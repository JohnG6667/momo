# Interactive official Codex CLI; isolated configuration, no cloud authentication.
[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$Workspace)
$ErrorActionPreference='Stop'
$workspacePath=(Resolve-Path -LiteralPath $Workspace).Path
$localConfig='D:\AI\codex-local-home'
New-Item -ItemType Directory -Force $localConfig | Out-Null
if (-not (Test-Path (Join-Path $localConfig 'config.toml'))) {
  @'
web_search = "disabled"
model_context_window = 8192
model_auto_compact_token_limit = 6000
[windows]
sandbox = "mxc"
'@ | Set-Content (Join-Path $localConfig 'config.toml') -Encoding ascii
}
if (-not (Test-Path -LiteralPath (Join-Path $workspacePath '.git') -PathType Leaf)) {
  throw 'Use an isolated Git worktree. The main checkout is not accepted.'
}
$info=[Diagnostics.ProcessStartInfo]::new()
$info.FileName=(Get-Command codex -ErrorAction Stop).Source
$info.WorkingDirectory=$workspacePath
$info.UseShellExecute=$false
$info.Arguments='--no-daemon --oss --local-provider ollama -m qwen3.5:9b --sandbox workspace-write --ask-for-approval on-request'
$info.EnvironmentVariables['CODEX_HOME']=$localConfig
$info.EnvironmentVariables['OLLAMA_HOST']='127.0.0.1:11434'
$info.EnvironmentVariables['OLLAMA_NO_CLOUD']='1'
$info.EnvironmentVariables.Remove('OPENAI_API_KEY')
$info.EnvironmentVariables.Remove('OPENAI_BASE_URL')
$gate=[Threading.Mutex]::new($false,'Local\MomoManualAI')
$locked=$false
try {
  $locked=$gate.WaitOne(5000)
  if (-not $locked) { throw 'Runtime registry busy.' }
  $child=[Diagnostics.Process]::Start($info)
  $registry='D:\AI\state\agents.json'
  $records=@()
  if (Test-Path $registry) { $records=@((Get-Content $registry -Raw | ConvertFrom-Json).agents | Where-Object { $_.pid }) }
  $records+=[pscustomobject]@{pid=$child.Id;startTimeUtc=$child.StartTime.ToUniversalTime().ToString('o');executable=$info.FileName}
  @{agents=@($records)} | ConvertTo-Json -Depth 6 | Set-Content $registry -Encoding utf8
} finally { if ($locked) { $gate.ReleaseMutex() }; $gate.Dispose() }
$child.WaitForExit()
exit $child.ExitCode
