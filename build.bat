@echo off
setlocal
cd /d "%~dp0"

set "GPP=g++"
where g++ >nul 2>nul
if errorlevel 1 (
  for /d %%D in ("%LOCALAPPDATA%\Microsoft\WinGet\Packages\BrechtSanders.WinLibs*") do (
    if exist "%%D\mingw64\bin\g++.exe" set "GPP=%%D\mingw64\bin\g++.exe"
  )
)

echo [CSS Quest] Compiling C++20 Game Engine & HTTP Server...
"%GPP%" -std=c++20 -O2 -Wall -Wextra -Icpp cpp/main.cpp -o css_quest_server.exe -static -static-libgcc -static-libstdc++ -lws2_32
if errorlevel 1 (
  echo [ERROR] Compilation failed. Ensure MinGW-w64 g++ is installed.
  pause
  exit /b 1
)

echo [CSS Quest] Build succeeded: css_quest_server.exe
if "%~1"=="--build-only" exit /b 0

echo [CSS Quest] Launching http://127.0.0.1:8080 ...
css_quest_server.exe --port 8080 --open
