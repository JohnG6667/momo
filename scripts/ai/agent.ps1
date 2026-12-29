# Manual launcher. Registers only the process it creates so Stop can release it.
[CmdletBinding()]
param(
  [Parameter(Mandatory=$true)][string]$Task,
  [Parameter(Mandatory=$true)][string]$Workspace,
  [ValidateSet('LOCAL','HYBRID','CODEX')][string]$Mode='HYBRID',
  [ValidateSet('qwen2.5-coder:7b','qwen3.5:9b')][string]$Model='qwen3.5:9b',
  [switch]$AllowChecks,
  [ValidatePattern('^[a-z0-9-]+$')][string]$AutoIntegrate
)
$ErrorActionPreference='Stop'
$project=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$taskPath=(Resolve-Path -LiteralPath $Task).Path
$workspacePath=(Resolve-Path -LiteralPath $Workspace).Path
$registry='D:\AI\state\agents.json'
$logRoot=Join-Path $project ('qa\ai\launcher-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force $logRoot | Out-Null
$arguments=@(('"'+(Join-Path $PSScriptRoot 'task.mjs')+'"'),'--task',('"'+$taskPath+'"'),'--workspace',('"'+$workspacePath+'"'),'--mode',$Mode,'--model',$Model)
if ($AllowChecks) { $arguments+='--allow-checks' }
$gate=[Threading.Mutex]::new($false,'Local\MomoManualAI')
$locked=$false
try {
  $locked=$gate.WaitOne(5000)
  if (-not $locked) { throw 'Agent registry is busy.' }
  $records=@()
  if (Test-Path -LiteralPath $registry) { $records=@((Get-Content $registry -Raw | ConvertFrom-Json).agents | Where-Object { $_.pid }) }
  $child=Start-Process -FilePath (Get-Command node).Source -ArgumentList $arguments -WindowStyle Hidden -PassThru -WorkingDirectory $project -RedirectStandardOutput (Join-Path $logRoot 'stdout.log') -RedirectStandardError (Join-Path $logRoot 'stderr.log')
  # Retain the native handle so Windows PowerShell can read ExitCode after termination.
  $null=$child.Handle
  $records+=[pscustomobject]@{pid=$child.Id;startTimeUtc=$child.StartTime.ToUniversalTime().ToString('o');executable=(Get-Command node).Source}
  @{agents=@($records)} | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $registry -Encoding UTF8
  $runtimePath='D:\AI\state\runtime.json'
  if (Test-Path -LiteralPath $runtimePath) {
    $runtime=Get-Content $runtimePath -Raw | ConvertFrom-Json
    $runtime.mode=$Mode
    $runtime | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $runtimePath -Encoding UTF8
  }
} finally {
  if ($locked) { $gate.ReleaseMutex() }
  $gate.Dispose()
}
Write-Output "Mode $Mode; model $Model; registered PID $($child.Id); logs $logRoot"
$child.WaitForExit()
$child.Refresh()
Get-Content (Join-Path $logRoot 'stdout.log')
Get-Content (Join-Path $logRoot 'stderr.log')
if ($null -eq $child.ExitCode) { throw 'Agent exit code unavailable; integration denied.' }
if ($child.ExitCode -eq 0 -and $AutoIntegrate) {
  if ($Mode -eq 'CODEX') { throw 'Automatic integration requires a local task.' }
  & node (Join-Path $PSScriptRoot 'integrate.mjs') $AutoIntegrate $workspacePath
  exit $LASTEXITCODE
}
exit $child.ExitCode
