@echo off
chcp 65001 >nul
set "NODE_DIR=C:\Users\Administrator\.workbuddy\binaries\node\versions\22.22.2-6"
set "PATH=%NODE_DIR%;%PATH%"
cd /d "%~dp0"
echo.
echo ========= Expo 登录 =========
echo 按提示输入你注册时的 邮箱/用户名 和 密码
echo 密码输入时屏幕不显示任何字符，是正常的，输完直接回车
echo =============================
echo.
call "%NODE_DIR%\npx.cmd" expo login
echo.
echo ---- 如果上面显示 Logged in as 你的用户名 就成功了 ----
pause
