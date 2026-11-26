@echo off
setlocal
cd /d "%~dp0"
set "EVM_NODE=node"
node -e "if(Number(process.versions.node.split('.')[0])<20)process.exit(1)" >nul 2>nul
if errorlevel 1 (
 if exist "%ProgramFiles%\nodejs\node.exe" (
  set "EVM_NODE=%ProgramFiles%\nodejs\node.exe"
 ) else (
  echo Node.js 20 or newer is required. Install it from https://nodejs.org
  pause
  exit /b 1
 )
)
"%EVM_NODE%" -e "if(Number(process.versions.node.split('.')[0])<20)process.exit(1)"
if errorlevel 1 (
 echo Node.js 20 or newer is required.
 pause
 exit /b 1
)
if not exist "backend\assembly\voting_core.bin" (
 echo Extract All from the ZIP first. Keep all folders together.
 pause
 exit /b 1
)
set "EVM_OPEN_BROWSER=1"
"%EVM_NODE%" backend\server.js
pause
