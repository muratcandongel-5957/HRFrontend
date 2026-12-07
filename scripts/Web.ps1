[CmdletBinding()]
param([ValidateSet('dev', 'install', 'build', 'preview')][string]$Action = 'dev')

$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path $PSScriptRoot -Parent
$taskPnpm = Get-Command pnpm -ErrorAction SilentlyContinue
$taskNode = Get-Command node -ErrorAction SilentlyContinue
$taskBundledPnpm = if ($taskNode) {
    Join-Path (Split-Path (Split-Path $taskNode.Source)) 'node_modules/pnpm/bin/pnpm.cjs'
}
[string[]]$taskArguments = if ($Action -eq 'install') { @('install', '--frozen-lockfile') } else { @($Action) }

Push-Location $taskRoot
try {
    if ($taskPnpm) {
        & $taskPnpm.Source @taskArguments
    } elseif ($taskBundledPnpm -and (Test-Path -LiteralPath $taskBundledPnpm)) {
        # Codex ile gelen Node runtime'ında pnpm PATH'te olmayabilir.
        & $taskNode.Source $taskBundledPnpm @taskArguments
    } else {
        throw 'Node.js 24+ ve pnpm 11.25.0 gerekli. Tam Docker kurulumu için scripts/Start.ps1 kullanabilirsiniz.'
    }
    if ($LASTEXITCODE -ne 0) { throw "Arayüz komutu başarısız: $Action" }
} finally {
    Pop-Location
}
