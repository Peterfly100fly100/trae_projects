@echo off
echo ================================================
echo         Android APK 打包脚本
echo ================================================

:: 设置工作目录
cd /d "%~dp0"

:: 检查是否安装依赖
if not exist "node_modules" (
    echo [INFO] 正在安装依赖...
    npm install
    if %errorlevel% neq 0 (
        echo [ERROR] 依赖安装失败
        pause
        exit /b 1
    )
)

:: 进入 android 目录
cd android

:: 检查 gradlew.bat 是否存在
if not exist "gradlew.bat" (
    echo [ERROR] 未找到 gradlew.bat，请确认 Android 项目已初始化
    pause
    exit /b 1
)

:: 执行打包
echo [INFO] 开始打包 APK...
echo [INFO] 这可能需要几分钟，请耐心等待...
gradlew.bat assembleRelease

if %errorlevel% equ 0 (
    echo [SUCCESS] APK 打包成功！
    echo [INFO] APK 位置: android\app\build\outputs\apk\release\app-release.apk
    explorer "app\build\outputs\apk\release"
) else (
    echo [ERROR] APK 打包失败，请检查错误信息
)

pause