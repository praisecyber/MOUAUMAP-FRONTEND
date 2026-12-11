$ErrorActionPreference = 'Stop'

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
$javaHome = $env:JAVA_HOME
if (-not $javaHome -or -not (Test-Path (Join-Path $javaHome 'bin\java.exe'))) {
    $jdk = Get-ChildItem 'C:\Program Files\Microsoft' -Directory -Filter 'jdk-21*' -ErrorAction SilentlyContinue |
        Sort-Object Name -Descending |
        Select-Object -First 1
    if ($jdk) {
        $javaHome = $jdk.FullName
    }
}
if (-not $javaHome -or -not (Test-Path (Join-Path $javaHome 'bin\java.exe'))) {
    throw 'JDK 21 is required. Set JAVA_HOME to a JDK 21 installation before building the APK.'
}

$androidSdk = $env:ANDROID_HOME
if (-not $androidSdk) {
    $androidSdk = $env:ANDROID_SDK_ROOT
}
if (-not $androidSdk) {
    $androidSdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
}
if (-not (Test-Path $androidSdk)) {
    throw 'Android SDK not found. Set ANDROID_HOME to your Android SDK directory.'
}

$env:JAVA_HOME = $javaHome
$env:ANDROID_HOME = $androidSdk
$env:ANDROID_SDK_ROOT = $androidSdk
$env:Path = "$javaHome\bin;$androidSdk\platform-tools;$env:Path"

$downloadsPath = Join-Path $projectRoot 'dist\downloads'
$downloadsBackupPath = $null
if (Test-Path -LiteralPath $downloadsPath) {
    $downloadsBackupPath = Join-Path $env:TEMP ('mouau-downloads-' + [guid]::NewGuid().ToString('N'))
    Move-Item -LiteralPath $downloadsPath -Destination $downloadsBackupPath
}

Push-Location $projectRoot
try {
    & npm.cmd run android:assets
    if ($LASTEXITCODE -ne 0) {
        throw "Android app asset generation failed with exit code $LASTEXITCODE."
    }

    & npm.cmd run android:sync
    if ($LASTEXITCODE -ne 0) {
        throw "Capacitor Android sync failed with exit code $LASTEXITCODE."
    }

    Push-Location (Join-Path $projectRoot 'android')
    try {
        & .\gradlew.bat assembleDebug
        if ($LASTEXITCODE -ne 0) {
            throw "Gradle APK build failed with exit code $LASTEXITCODE."
        }
    }
    finally {
        try {
            if ($downloadsBackupPath -and (Test-Path -LiteralPath $downloadsBackupPath)) {
                if (Test-Path -LiteralPath $downloadsPath) {
                    Remove-Item -LiteralPath $downloadsPath -Recurse -Force
                }
                Move-Item -LiteralPath $downloadsBackupPath -Destination $downloadsPath
            }
        }
        finally {
            Pop-Location
        }
    }

    $apkPath = Join-Path $projectRoot 'android\app\build\outputs\apk\debug\app-debug.apk'
    $releaseDirectory = Join-Path $projectRoot 'release'
    New-Item -ItemType Directory -Force -Path $releaseDirectory | Out-Null
    $releaseApk = Join-Path $releaseDirectory 'MOUAU-Campus-Map-1.0.0-debug.apk'
    Copy-Item -LiteralPath $apkPath -Destination $releaseApk -Force
    Write-Output "Android APK created: $releaseApk"
}
finally {
    Pop-Location
}
