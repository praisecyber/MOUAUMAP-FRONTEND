$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
$sourceDirectory = Join-Path $projectRoot 'assets\app-assets'
$webAssetDirectory = Join-Path $projectRoot 'dist\app-assets'
$iconSourcePath = Join-Path $sourceDirectory 'MOUAU-Map-App-Icon.png'
$splashSourcePath = Join-Path $sourceDirectory 'MOUAU-Map-Splash.svg'

foreach ($sourcePath in @($iconSourcePath, $splashSourcePath)) {
    if (-not (Test-Path -LiteralPath $sourcePath -PathType Leaf)) {
        throw "Required app asset is missing: $sourcePath"
    }
}

New-Item -ItemType Directory -Force -Path $webAssetDirectory | Out-Null
Copy-Item -LiteralPath $iconSourcePath -Destination (Join-Path $webAssetDirectory 'MOUAU-Map-App-Icon.png') -Force
Copy-Item -LiteralPath $splashSourcePath -Destination (Join-Path $webAssetDirectory 'MOUAU-Map-Splash.svg') -Force

$sourceImage = [System.Drawing.Image]::FromFile($iconSourcePath)
try {
    foreach ($size in @(192, 512)) {
        $bitmap = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        try {
            $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
            $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
            $graphics.DrawImage($sourceImage, 0, 0, $size, $size)
            $bitmap.Save((Join-Path $webAssetDirectory "app-icon-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
        }
        finally {
            $graphics.Dispose()
            $bitmap.Dispose()
        }
    }
}
finally {
    $sourceImage.Dispose()
}

$sourceImage = [System.Drawing.Image]::FromFile($iconSourcePath)
$frames = @()
try {
    foreach ($size in @(16, 24, 32, 48, 64, 128, 256)) {
        $bitmap = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        $pngStream = New-Object System.IO.MemoryStream
        try {
            $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
            $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
            $graphics.DrawImage($sourceImage, 0, 0, $size, $size)
            $bitmap.Save($pngStream, [System.Drawing.Imaging.ImageFormat]::Png)
            $frames += ,([byte[]]$pngStream.ToArray())
        }
        finally {
            $pngStream.Dispose()
            $graphics.Dispose()
            $bitmap.Dispose()
        }
    }
}
finally {
    $sourceImage.Dispose()
}

$iconPath = Join-Path $projectRoot 'assets\icon.ico'
$iconStream = New-Object System.IO.MemoryStream
$writer = New-Object System.IO.BinaryWriter($iconStream)
try {
    $writer.Write([UInt16]0)
    $writer.Write([UInt16]1)
    $writer.Write([UInt16]$frames.Count)

    $offset = 6 + (16 * $frames.Count)
    for ($index = 0; $index -lt $frames.Count; $index++) {
        $size = @(16, 24, 32, 48, 64, 128, 256)[$index]
        $dimension = if ($size -eq 256) { [byte]0 } else { [byte]$size }
        $frame = $frames[$index]
        $writer.Write($dimension)
        $writer.Write($dimension)
        $writer.Write([byte]0)
        $writer.Write([byte]0)
        $writer.Write([UInt16]1)
        $writer.Write([UInt16]32)
        $writer.Write([UInt32]$frame.Length)
        $writer.Write([UInt32]$offset)
        $offset += $frame.Length
    }
    foreach ($frame in $frames) {
        $writer.Write($frame)
    }
    [System.IO.File]::WriteAllBytes($iconPath, $iconStream.ToArray())
}
finally {
    $writer.Dispose()
    $iconStream.Dispose()
}

foreach ($outputPath in @(
    (Join-Path $webAssetDirectory 'app-icon-192.png'),
    (Join-Path $webAssetDirectory 'app-icon-512.png'),
    $iconPath
)) {
    if (-not (Test-Path -LiteralPath $outputPath -PathType Leaf) -or (Get-Item -LiteralPath $outputPath).Length -eq 0) {
        throw "App asset generation did not create a required file: $outputPath"
    }
}

Write-Output "Synced app assets from $sourceDirectory."
