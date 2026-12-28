# Manual-only Ollama lifecycle. Never creates a service, startup entry or scheduled task.
[CmdletBinding()]
param(
  [ValidateSet('Start', 'Status', 'Stop')][string]$Action = 'Status',
  [string]$AiRoot = 'D:\AI'
)
$ErrorActionPreference = 'Stop'
$runtimeRoot = [IO.Path]::GetFullPath($AiRoot)
$binary = Join-Path $runtimeRoot 'ollama\ollama.exe'
$stateDirectory = Join-Path $runtimeRoot 'state'
$statePath = Join-Path $stateDirectory 'runtime.json'
$agentsPath = Join-Path $stateDirectory 'agents.json'
$endpoint = 'http://127.0.0.1:11434'

function Read-JsonFile([string]$Path) {
  if (Test-Path -LiteralPath $Path) { Get-Content -LiteralPath $Path -Raw | ConvertFrom-Json }
}
function Get-Identity($Process) {
  [pscustomobject]@{ pid = $Process.Id; startTimeUtc = $Process.StartTime.ToUniversalTime().ToString('o'); executable = $Process.Path }
}
function Read-Agents {
  $registry = Read-JsonFile $agentsPath
  if ($registry -and $registry.agents) { $registry.agents }
}
function Find-OwnedProcess($Identity) {
  if ($null -eq $Identity) { return $null }
  $candidate = Get-Process -Id $Identity.pid -ErrorAction SilentlyContinue
  if ($null -eq $candidate) { return $null }
  try {
    if ($candidate.StartTime.ToUniversalTime().ToString('o') -eq $Identity.startTimeUtc -and
        $candidate.Path -eq $Identity.executable) { return $candidate }
  } catch { return $null }
  return $null
}
function Get-ListeningProcess {
  @(Get-NetTCPConnection -LocalPort 11434 -State Listen -ErrorAction SilentlyContinue |
      Select-Object -ExpandProperty OwningProcess -Unique)
}
function Get-ProcessTree($RootIdentity) {
  $rootProcess = Find-OwnedProcess $RootIdentity
  if ($null -eq $rootProcess) { return @() }
  $identities = [Collections.Generic.List[object]]::new()
  $identities.Add($RootIdentity)
  $snapshot = @(Get-CimInstance Win32_Process)
  for ($index = 0; $index -lt $identities.Count; $index++) {
    $parent = $identities[$index]
    foreach ($item in $snapshot | Where-Object ParentProcessId -eq $parent.pid) {
      $child = Get-Process -Id $item.ProcessId -ErrorAction SilentlyContinue
      if ($null -ne $child -and $child.StartTime.ToUniversalTime() -ge [datetime]$parent.startTimeUtc) {
        $identities.Add((Get-Identity $child))
      }
    }
  }
  return $identities.ToArray()
}
function Stop-Identities($Identities) {
  $ordered = @($Identities)
  [array]::Reverse($ordered)
  foreach ($identity in $ordered) {
    $owned = Find-OwnedProcess $identity
    if ($null -ne $owned) { Stop-Process -Id $owned.Id -Force }
  }
  foreach ($identity in $ordered) {
    $owned = Find-OwnedProcess $identity
    if ($null -ne $owned) {
      $owned.WaitForExit(10000) | Out-Null
      if (Find-OwnedProcess $identity) { throw "Owned process $($identity.pid) did not exit." }
    }
  }
}
function Get-LocalJson([string]$Route) {
  Invoke-RestMethod -Uri "$endpoint$Route" -TimeoutSec 3
}

# Serialize Start and Stop across desktop shortcuts and terminals.
$gate = [Threading.Mutex]::new($false, 'Local\MomoManualAI')
$locked = $false
try {
  try { $locked = $gate.WaitOne(15000) } catch [Threading.AbandonedMutexException] { $locked = $true }
  if (-not $locked) { throw 'Another Momo AI lifecycle command is active. Try again shortly.' }
  $state = Read-JsonFile $statePath
  $server = Find-OwnedProcess $state
  $listeners = @(Get-ListeningProcess)
  if ($Action -eq 'Status') {
    $models = @(); $loaded = @(); $version = $null
    if ($null -ne $server -and $listeners -contains $server.Id) {
      $models = @((Get-LocalJson '/api/tags').models | Select-Object name, size)
      $loaded = @((Get-LocalJson '/api/ps').models | Select-Object name, size, size_vram, context_length, expires_at)
      $version = (Get-LocalJson '/api/version').version
    } else {
      $manifestRoot = Join-Path $runtimeRoot 'models\manifests'
      if (Test-Path -LiteralPath $manifestRoot) {
        $models = @(Get-ChildItem -LiteralPath $manifestRoot -File -Recurse | ForEach-Object {
          [pscustomobject]@{ name = ($_.Directory.Name + ':' + $_.Name); source = 'local manifest (server stopped)' }
        })
      }
    }
    $registeredAgents = @(Read-Agents)
    $activeAgents = @($registeredAgents | ForEach-Object { Find-OwnedProcess $_ } | Where-Object { $null -ne $_ } |
      Select-Object Id, ProcessName, WorkingSet64)
    $gpu = @()
    $ownedIdentities = @(Get-ProcessTree $state)
    foreach ($agent in $registeredAgents) { $ownedIdentities += @(Get-ProcessTree $agent) }
    $ownedProcesses = @($ownedIdentities | ForEach-Object { Find-OwnedProcess $_ } |
      Where-Object { $null -ne $_ } | Sort-Object Id -Unique | Select-Object Id, ProcessName, WorkingSet64)
    if (Get-Command nvidia-smi -ErrorAction SilentlyContinue) {
      $gpu = @(& nvidia-smi --query-gpu=name,driver_version,memory.used,memory.total,utilization.gpu --format=csv,noheader)
    }
    [pscustomobject]@{
      ownedServerActive = ($null -ne $server); listeners = $listeners; version = $version
      mode = $(if ($state -and $state.mode) { $state.mode } else { 'HYBRID' })
      models = $models; loaded = $loaded; gpu = $gpu; agents = $activeAgents
      serverRamBytes = $(if ($server) { $server.WorkingSet64 } else { 0 })
      ownedProcesses = $ownedProcesses
      ownedRamBytes = [long](($ownedProcesses | Measure-Object WorkingSet64 -Sum).Sum)
      endpoint = $endpoint; startup = 'manual only; reboot verification remains manual'
    } | ConvertTo-Json -Depth 7
    return
  }
  if ($Action -eq 'Start') {
    if ($server) {
      if ($listeners -notcontains $server.Id) { throw 'Owned server exists but is not listening. Inspect its logs or stop it first.' }
      Write-Output "Momo Ollama already running (PID $($server.Id)); no duplicate started."
      return
    }
    if ($listeners.Count -gt 0) { throw 'Port 11434 belongs to an unregistered process. Refusing to adopt or stop it.' }
    if (-not (Test-Path -LiteralPath $binary)) { throw "Portable Ollama is missing: $binary" }
    if (-not (Get-Command nvidia-smi -ErrorAction SilentlyContinue)) { throw 'NVIDIA driver diagnostic is unavailable; GPU availability cannot be verified.' }
    & nvidia-smi --query-gpu=name,memory.free --format=csv,noheader
    if ($LASTEXITCODE -ne 0) { throw 'NVIDIA GPU check failed.' }
    New-Item -ItemType Directory -Force -Path $stateDirectory, (Join-Path $runtimeRoot 'models') | Out-Null
    $settings = @{
      OLLAMA_HOST = '127.0.0.1:11434'; OLLAMA_MODELS = (Join-Path $runtimeRoot 'models')
      OLLAMA_NO_CLOUD = '1'; OLLAMA_NUM_PARALLEL = '1'; OLLAMA_MAX_LOADED_MODELS = '1'
      OLLAMA_CONTEXT_LENGTH = '8192'; OLLAMA_KEEP_ALIVE = '60s'
    }
    $previous = @{}
    try {
      foreach ($name in $settings.Keys) {
        $previous[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
        [Environment]::SetEnvironmentVariable($name, $settings[$name], 'Process')
      }
      $process = Start-Process -FilePath $binary -ArgumentList 'serve' -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $stateDirectory 'ollama.stdout.log') `
        -RedirectStandardError (Join-Path $stateDirectory 'ollama.stderr.log')
      $identity = Get-Identity $process
      $identity | Add-Member -NotePropertyName mode -NotePropertyValue 'HYBRID'
      $identity | ConvertTo-Json | Set-Content -LiteralPath $statePath -Encoding UTF8
    } finally {
      foreach ($name in $previous.Keys) { [Environment]::SetEnvironmentVariable($name, $previous[$name], 'Process') }
    }
    $ready = $false
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
      if (-not (Find-OwnedProcess $identity)) { break }
      try {
        if (@(Get-ListeningProcess) -contains $identity.pid) {
          $null = Get-LocalJson '/api/version'; $ready = $true; break
        }
      } catch { }
      Start-Sleep -Milliseconds 500
    }
    if (-not $ready) {
      Stop-Identities @(Get-ProcessTree $identity)
      throw "Ollama failed to become ready. See $stateDirectory\ollama.stderr.log"
    }
    Write-Output "Momo Ollama ready at $endpoint; HYBRID mode, cloud inference disabled. Models load on demand."
    return
  }
  # Agent processes must be explicitly registered by the launcher, using the same identity schema.
  $tracked = [Collections.Generic.List[object]]::new()
  foreach ($agent in @(Read-Agents)) {
    $tree = @(Get-ProcessTree $agent)
    foreach ($item in $tree) { $tracked.Add($item) }
    Stop-Identities $tree
  }
  if ($server) {
    $tree = @(Get-ProcessTree $state)
    foreach ($item in $tree) { $tracked.Add($item) }
    if ($listeners -contains $server.Id) {
      try {
        foreach ($model in (Get-LocalJson '/api/ps').models) {
          $body = @{ model = $model.name; keep_alive = 0; stream = $false } | ConvertTo-Json
          $null = Invoke-RestMethod -Uri "$endpoint/api/generate" -Method Post -ContentType 'application/json' -Body $body -TimeoutSec 30
        }
      } catch { Write-Warning "Model unload request failed; stopping owned processes: $_" }
    }
    Stop-Identities $tree
  }
  foreach ($item in $tracked) {
    if (Find-OwnedProcess $item) { throw "Owned process $($item.pid) is still running." }
  }
  if ($listeners.Count -gt 0 -and -not $server) {
    Write-Warning 'An unregistered listener remains on port 11434; it was not touched.'
  }
  Write-Output 'All registered Momo AI processes have stopped. Other applications were not touched.'
} finally {
  if ($locked) { $gate.ReleaseMutex() }
  $gate.Dispose()
}
