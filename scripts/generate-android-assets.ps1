$ErrorActionPreference = 'Stop'

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
$sourceAssets = Join-Path $projectRoot 'assets\app-assets'
$inputAssets = Join-Path $sourceAssets '.capacitor-input'
$inputAssetPath = Join-Path 'assets\app-assets' '.capacitor-input'
$adaptiveIcons = Join-Path $projectRoot 'android\app\src\main\res\mipmap-anydpi-v26'

$assetMappings = @{
    'MOUAU-Map-App-Icon.png' = 'icon-only.png'
    'MOUAU-Map-Splash.svg' = 'splash.svg'
}
foreach ($sourceName in $assetMappings.Keys) {
    $sourcePath = Join-Path $sourceAssets $sourceName
    if (-not (Test-Path -LiteralPath $sourcePath -PathType Leaf)) {
        throw "Required app asset is missing: $sourcePath"
    }
}

New-Item -ItemType Directory -Force -Path $inputAssets | Out-Null
foreach ($sourceName in $assetMappings.Keys) {
    Copy-Item -LiteralPath (Join-Path $sourceAssets $sourceName) -Destination (Join-Path $inputAssets $assetMappings[$sourceName]) -Force
}

Remove-Item -LiteralPath (Join-Path $adaptiveIcons 'ic_launcher.xml'), (Join-Path $adaptiveIcons 'ic_launcher_round.xml') -Force -ErrorAction SilentlyContinue

Push-Location $projectRoot
try {
    $generated = $false
    for ($attempt = 1; $attempt -le 5 -and -not $generated; $attempt++) {
        Remove-Item -LiteralPath (Join-Path $adaptiveIcons 'ic_launcher.xml'), (Join-Path $adaptiveIcons 'ic_launcher_round.xml') -Force -ErrorAction SilentlyContinue
        $output = & npm.cmd exec -- capacitor-assets generate --android --assetPath $inputAssetPath --iconBackgroundColor '#12331e' --iconBackgroundColorDark '#12331e' --splashBackgroundColor '#12331e' --splashBackgroundColorDark '#12331e' 2>&1
        $exitCode = $LASTEXITCODE
        $outputText = $output | Out-String
        Write-Output $outputText
        $generated = $exitCode -eq 0 -and $outputText -notmatch 'Unable to generate assets'
        if (-not $generated -and $attempt -lt 5) {
            Write-Warning "Capacitor app-assets encountered a Windows file lock; retrying ($attempt/5)."
            Start-Sleep -Seconds 1
        }
    }
    if (-not $generated) {
        throw 'Capacitor app asset generation failed after five attempts.'
    }

    $requiredAssets = @(
        (Join-Path $projectRoot 'android\app\src\main\res\mipmap-xxxhdpi\ic_launcher.png'),
        (Join-Path $projectRoot 'android\app\src\main\res\drawable\splash.png')
    )
    foreach ($assetPath in $requiredAssets) {
        if (-not (Test-Path $assetPath) -or (Get-Item $assetPath).Length -eq 0) {
            throw "Capacitor app asset generation did not create a required resource: $assetPath"
        }
    }
}
finally {
    try {
        Pop-Location
    }
    finally {
        Remove-Item -LiteralPath $inputAssets -Recurse -Force -ErrorAction SilentlyContinue
    }
}
