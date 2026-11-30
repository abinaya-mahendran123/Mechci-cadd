@echo off
REM Start MECHCI API and React dev server if they are not already running.
REM Rebuild dist/ first so the backend never serves a stale UI after a git pull.

echo Building frontend from current source...
pushd "%~dp0frontend"
call npm run build
set BUILD_RC=%ERRORLEVEL%
popd
if not "%BUILD_RC%"=="0" (
  echo.
  echo ERROR: frontend build failed. Fix the error and run start.cmd again.
  exit /b 1
)

powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 8001 -State Listen -ErrorAction SilentlyContinue)) { Start-Process -FilePath 'python' -ArgumentList @('-m','uvicorn','app.main:app','--host','127.0.0.1','--port','8001') -WorkingDirectory '%~dp0backend' -WindowStyle Hidden; Write-Host 'API started' } else { Write-Host 'API already running' }"
powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue)) { Start-Process -FilePath 'cmd.exe' -ArgumentList @('/c','npm run dev -- --host 127.0.0.1 --port 5173') -WorkingDirectory '%~dp0frontend' -WindowStyle Hidden; Write-Host 'React dev started' } else { Write-Host 'React dev already running' }"
echo.
echo Open the site at (USE THIS URL): http://localhost:5173
echo API / freshly built copy:       http://127.0.0.1:8001
echo Admin: http://127.0.0.1:8001/admin
