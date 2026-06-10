@echo off
chcp 65001 >nul
echo ================================================
echo         ngrok 公网访问一键启动脚本
echo ================================================
echo.

:: 检查 ngrok 是否存在
if not exist "ngrok.exe" (
    echo [ERROR] 未找到 ngrok.exe，请先下载 ngrok
    echo         下载地址: https://ngrok.com/download
    echo         下载后将 ngrok.exe 放在此目录
    pause
    exit /b 1
)

:: 设置工作目录
cd /d "%~dp0"

:: 停止可能正在运行的服务
echo [INFO] 检查并停止已运行的服务...
taskkill /f /im java.exe 2>nul
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul

:: 启动后端服务
echo.
echo [INFO] 启动后端服务...
start "Backend" cmd /k "cd backend && java -jar target/management-service-1.0.0.jar"

:: 等待后端启动
echo [INFO] 等待后端服务启动...
timeout /t 8 /nobreak >nul

:: 启动前端服务
echo [INFO] 启动前端服务...
start "Frontend" cmd /k "cd webapp && npm run start -- --host"

:: 等待前端启动
echo [INFO] 等待前端服务启动...
timeout /t 5 /nobreak >nul

:: 启动 ngrok 转发
echo.
echo [INFO] 启动 ngrok 内网穿透...
echo [INFO] 请确保已登录 ngrok (ngrok config add-authtoken YOUR_TOKEN)
echo.

:: 启动 ngrok 转发两个端口
start "Ngrok" cmd /k "ngrok http --domain=your-domain.ngrok.io 8080"

echo ================================================
echo         服务启动完成！
echo ================================================
echo.
echo 请在 ngrok 窗口中查看公网访问地址
echo 格式类似: https://xxxx-xx-xx-xx-xx.ngrok.io
echo.
echo 后端API地址: https://xxxx-xx-xx-xx-xx.ngrok.io/api
echo 前端访问地址: http://localhost:5173 (局域网)
echo.
echo 按任意键退出...
pause >nul