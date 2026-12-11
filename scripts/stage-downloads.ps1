$ErrorActionPreference = 'Stop'

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
$releaseDirectory = Join-Path $projectRoot 'release'
$downloadsDirectory = Join-Path $projectRoot 'dist\downloads'
$downloads = @(
    'MOUAU-Campus-Map-1.0.0-debug.apk',
    'MOUAU-Campus-Map-Setup-1.0.0.exe'
)

foreach ($file in $downloads) {
    $source = Join-Path $releaseDirectory $file
    if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
        throw "Cannot stage missing download: $source"
    }
}

New-Item -ItemType Directory -Force -Path $downloadsDirectory | Out-Null
foreach ($file in $downloads) {
    Copy-Item -LiteralPath (Join-Path $releaseDirectory $file) -Destination (Join-Path $downloadsDirectory $file) -Force
}

Get-ChildItem -LiteralPath $downloadsDirectory -File | Select-Object Name, Length
