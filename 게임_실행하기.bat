@echo off
chcp 65001 > nul
title 두뇌 활짝! 틀린그림 찾기 게임 실행기
echo =============================================================
echo   🌸 [두뇌 활짝! 틀린그림 찾기] 게임을 준비 중입니다... 🌸
echo =============================================================
echo.

:: 포트 8080이 이미 활성화되어 있는지 진단
netstat -ano | findstr :8080 >nul 2>nul
if %errorlevel% equ 0 goto already_running

:: 활성화되어 있지 않다면 웹서버 구동 및 브라우저 기동
start "" "http://localhost:8080"

:: 1. Node.js (npx) 설치 여부 검사
where node >nul 2>nul
if %errorlevel% equ 0 goto run_node

:: 2. Python 설치 여부 검사
where python >nul 2>nul
if %errorlevel% equ 0 goto run_python

:: 3. 둘 다 없는 경우 직접 더블클릭 방식으로 실행 브라우저 오픈
echo [안내] 컴퓨터에 서버 환경이 없어 파일을 직접 실행합니다.
echo (일부 최신 브라우저 보안에 따라 소리 효과 등이 생략될 수 있습니다.)
echo.
start "" "index.html"
goto end

:run_node
echo [안내] Node.js 서버를 구동합니다...
npx -y http-server -p 8080 -c-1
goto end

:run_python
echo [안내] 파이썬 서버를 구동합니다...
python -m http.server 8080
goto end

:already_running
echo =============================================================
echo   💡 [알림] 게임 서버가 이미 컴퓨터에서 안전하게 구동 중입니다!
echo   중복 실행할 필요 없이 게임이 백그라운드에서 열려 있습니다.
echo   바로 인터넷 창을 띄워 드렸으니 즐거운 시간 보내세요! 🌸
echo =============================================================
echo.
start "" "http://localhost:8080"
goto end

:end
pause
