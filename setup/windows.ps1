# Prepares this folder on Windows, then opens the menu.
# Node.js is placed in .tools\ inside this folder, only if a suitable one is missing.
# Nothing is installed on the rest of the computer, and no administrator rights are needed.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Set-Location (Join-Path $PSScriptRoot '..')
[Console]::OutputEncoding = [Text.Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$version = '22.24.0'
# From https://nodejs.org/dist/v22.24.0/SHASUMS256.txt
$checksums = @{
    'x64'   = '4263b6f719b291ceec663d4416100e745429f3981e76eb97d362409e635e3366'
    'arm64' = '05f458a6f16a9f035b1ee8e007416892b081fc3e3ce89f8f60feba99a8efae61'
}

function Test-Node($program) {
    if (-not (Get-Command $program -ErrorAction SilentlyContinue)) { return $false }
    $found = (& $program -p 'process.versions.node') -split '\.'
    return ([int]$found[0] -gt 22) -or (([int]$found[0] -eq 22) -and ([int]$found[1] -ge 13))
}

$own = Join-Path (Get-Location) '.tools\node'
if (Test-Node (Join-Path $own 'node.exe')) {
    $env:Path = "$own;$env:Path"
}
elseif (-not ((Test-Node 'node') -and (Get-Command 'npm' -ErrorAction SilentlyContinue))) {
    $processor = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
    $cpu = switch ($processor) { 'AMD64' { 'x64' } 'ARM64' { 'arm64' } default { throw "This computer type is not supported: $processor" } }
    $name = "node-v$version-win-$cpu"
    Write-Host "Downloading Node.js $version, the program that runs your website (about 35 MB)..."
    New-Item -ItemType Directory -Force -Path '.tools' | Out-Null
    $file = Join-Path (Get-Location) ".tools\$name.zip"
    Invoke-WebRequest "https://nodejs.org/dist/v$version/$name.zip" -OutFile $file -UseBasicParsing
    if ((Get-FileHash $file -Algorithm SHA256).Hash -ne $checksums[$cpu]) {
        Remove-Item $file
        throw 'The downloaded file is not the expected one, so it was deleted. Start again.'
    }
    if (Test-Path $own) { Remove-Item -Recurse -Force $own }
    # The tar that ships with Windows 10 and 11 is much faster than Expand-Archive and copes with long paths.
    & (Join-Path $env:SystemRoot 'System32\tar.exe') -xf $file -C '.tools'
    if ($LASTEXITCODE -ne 0) { throw 'Node.js could not be unpacked.' }
    Rename-Item (Join-Path (Get-Location) ".tools\$name") 'node'
    Remove-Item $file
    $env:Path = "$own;$env:Path"
}
& node scripts/start.js
exit $LASTEXITCODE
