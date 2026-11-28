@echo off
REM Start MECHCI API and React dev server if they are not already running.
powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 8001 -State Listen -ErrorAction SilentlyContinue)) { Start-Process -FilePath 'python' -ArgumentList @('-m','uvicorn','app.main:app','--host','127.0.0.1','--port','8001') -WorkingDirectory 'D:\Mechi cad\backend' -WindowStyle Hidden; Write-Host 'API started' } else { Write-Host 'API already running' }"
powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue)) { Start-Process -FilePath 'cmd.exe' -ArgumentList @('/c','npm run dev -- --host 127.0.0.1 --port 5173') -WorkingDirectory 'D:\Mechi cad\frontend' -WindowStyle Hidden; Write-Host 'React dev started' } else { Write-Host 'React dev already running' }"
echo.
echo API:   http://127.0.0.1:8001
echo React: http://localhost:5173
echo Admin: http://127.0.0.1:8001/admin
