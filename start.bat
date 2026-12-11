@echo off
rem ============================================
rem  mengxin weibo project - one click start
rem  Double click: start backend then open browser
rem ============================================
cd /d "%~dp0backend"
curl -s -o nul -m 2 http://localhost:8321/index.html
if errorlevel 1 (
    echo [start] backend not running, starting node server...
    start "mengxin-backend" /min cmd /c "node server.js"
    echo [start] waiting for server...
    timeout /t 3 /nobreak >nul
) else (
    echo [start] backend already running
)
start "" http://localhost:8321/index.html
echo [start] opened http://localhost:8321/index.html
