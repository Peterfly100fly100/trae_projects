@echo off
chcp 65001 >nul
echo ================================================
echo         停止所有服务
echo ================================================
echo.

echo [INFO] 正在停止后端服务...
taskkill /f /im java.exe 2>nul

echo [INFO] 正在停止前端服务...
taskkill /f /im node.exe 2>nul

echo [INFO] 正在停止 ngrok...
taskkill /f /im ngrok.exe 2>nul

echo.
echo [SUCCESS] 所有服务已停止！
pause