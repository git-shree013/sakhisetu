$ErrorActionPreference = 'Stop'

$configuredUri = $env:MONGO_URI
$backendEnvFile = Join-Path $PSScriptRoot '..\.env'
if (-not $configuredUri -and (Test-Path $backendEnvFile)) {
  $mongoSetting = Get-Content $backendEnvFile | Where-Object { $_ -match '^\s*MONGO_URI\s*=' } | Select-Object -First 1
  if ($mongoSetting) {
    $configuredUri = ($mongoSetting -replace '^\s*MONGO_URI\s*=\s*', '').Trim().Trim('"').Trim("'")
  }
}

if ($configuredUri) {
  Write-Output 'MONGO_URI is configured; skipping the local MongoDB process.'
  exit 0
}

$portCheck = New-Object System.Net.Sockets.TcpClient
try {
  $connection = $portCheck.BeginConnect('127.0.0.1', 27017, $null, $null)
  if ($connection.AsyncWaitHandle.WaitOne(1000) -and $portCheck.Connected) {
    Write-Output 'MongoDB is already available on 127.0.0.1:27017.'
    exit 0
  }
} finally {
  $portCheck.Close()
}

$portableMongod = Join-Path $env:LOCALAPPDATA 'SakhiSetu\mongodb-win32-x86_64-windows-8.0.23\bin\mongod.exe'
$installedMongod = Get-Command mongod.exe -ErrorAction SilentlyContinue
$mongod = if (Test-Path $portableMongod) { $portableMongod } elseif ($installedMongod) { $installedMongod.Source } else { $null }
if (-not $mongod) {
  throw 'MongoDB is unavailable. Install MongoDB or set MONGO_URI in backend/.env.'
}

$dbPath = Join-Path $env:LOCALAPPDATA 'SakhiSetu\data\db'
New-Item -ItemType Directory -Force -Path $dbPath | Out-Null
Write-Output "Starting MongoDB with data stored at $dbPath"
& $mongod --dbpath $dbPath --bind_ip 127.0.0.1 --port 27017
if ($LASTEXITCODE -ne 0) {
  throw "MongoDB exited with code $LASTEXITCODE"
}
