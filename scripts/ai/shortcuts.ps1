# Creates manual desktop launchers only; never modifies Windows Startup.
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$desktop = [Environment]::GetFolderPath('Desktop')
$project = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$runtime = Join-Path $PSScriptRoot 'runtime.ps1'
$powershell = Join-Path $PSHOME 'powershell.exe'
$shell = New-Object -ComObject WScript.Shell
foreach ($entry in @(
  @{ Name = 'Iniciar IA - Momo'; Action = 'Start' },
  @{ Name = 'Estado IA - Momo'; Action = 'Status' },
  @{ Name = 'Detener IA - Momo'; Action = 'Stop' }
)) {
  $target = Join-Path $desktop ($entry.Name + '.lnk')
  if (Test-Path -LiteralPath $target) {
    $existing = $shell.CreateShortcut($target)
    if ($existing.Arguments -notlike "*$runtime*") { throw "Existing unrelated shortcut preserved: $target" }
  }
  $shortcut = $shell.CreateShortcut($target)
  $shortcut.TargetPath = $powershell
  $shortcut.Arguments = '-NoProfile -NoExit -File "' + $runtime + '" -Action ' + $entry.Action
  $shortcut.WorkingDirectory = $project
  $shortcut.Description = 'Momo AI: manual operation, no Windows autostart.'
  $shortcut.Save()
  Write-Output $target
}
