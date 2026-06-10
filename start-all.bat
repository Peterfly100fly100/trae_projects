@echo off
chcp 65001 >nul
echo ================================================
echo         科室管理系统 - 公网访问一键启动
echo ================================================
echo.

if not exist "ngrok.exe" (
    echo [ERROR] 未找到 ngrok.exe
    echo         请从 https://ngrok.com/download 下载
    echo         并将 ngrok.exe 放在此目录
    pause
    exit /b 1
)

cd /d "%~dp0"

echo [INFO] 停止已运行的服务...
taskkill /f /im java.exe 2>nul
taskkill /f /im node.exe 2>nul
taskkill /f /im ngrok.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo [INFO] 启动后端服务 (端口 8080)...
start "Backend-Service" /min cmd /k "cd backend && java -jar target/management-service-1.0.0.jar"

echo [INFO] 等待后端服务启动...
timeout /t 10 /nobreak >nul

echo [INFO] 启动前端服务 (端口 5173)...
start "Frontend-Service" /min cmd /k "cd webapp && npm run start -- --host"

echo [INFO] 等待前端服务启动...
timeout /t 5 /nobreak >nul

echo.
echo [INFO] 启动 ngrok 内网穿透...
echo [INFO] 公网地址将在下方显示...
echo ================================================
echo.
ngrok start --all --config=ngrok.yml

echo.
echo ================================================
echo         服务已全部启动！
echo ================================================
echo.
pause