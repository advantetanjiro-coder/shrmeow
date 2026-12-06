param(
  [int]$Port = 8080,
  [switch]$BuildOnly,
  [switch]$OpenBrowser
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

$gpp = Get-Command g++ -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source
if (-not $gpp) {
  $winlibs = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\BrechtSanders.WinLibs*" -Directory -ErrorAction SilentlyContinue |
    Select-Object -First 1
  if ($winlibs -and (Test-Path "$($winlibs.FullName)\mingw64\bin\g++.exe")) {
    $gpp = "$($winlibs.FullName)\mingw64\bin\g++.exe"
    $env:Path = "$($winlibs.FullName)\mingw64\bin;$env:Path"
  }
}

if (-not $gpp) {
  throw "g++.exe was not found. Install MinGW-w64 (WinLibs) first."
}

Write-Host "[CSS Quest] Compiling C++20 engine with $gpp ..." -ForegroundColor Cyan
& $gpp -std=c++20 -O2 -Wall -Wextra -Icpp cpp/main.cpp -o css_quest_server.exe -static -static-libgcc -static-libstdc++ -lws2_32
if ($LASTEXITCODE -ne 0) {
  throw "g++ compilation failed with exit code $LASTEXITCODE"
}

Write-Host "[CSS Quest] Compiled css_quest_server.exe successfully." -ForegroundColor Green
if ($BuildOnly) { return }

$argsList = @("--port", "$Port")
if ($OpenBrowser) { $argsList += "--open" }
& "$root\css_quest_server.exe" @argsList
