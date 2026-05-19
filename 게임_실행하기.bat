@echo off
chcp 65001 > nul
title 두뇌 활짝! 틀린그림 찾기 게임 실행기
echo =============================================================
echo   🌸 [두뇌 활짝! 틀린그림 찾기] 게임을 준비 중입니다... 🌸
echo   이 검은색 창을 닫지 마시고 최소화해 두시면 됩니다.
echo =============================================================
echo.

:: 포트 8080으로 웹서버 실행 및 브라우저 기동
start "" "http://localhost:8080"

:: 1. Node.js (npx) 설치 여부 검사
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo [안내] Node.js 서버를 구동합니다...
    npx -y http-server -p 8080 -c-1
    goto end
)

:: 2. Python 설치 여부 검사
where python >nul 2>nul
if %errorlevel% equ 0 (
    echo [안내] 파이썬 서버를 구동합니다...
    python -m http.server 8080
    goto end
)

:: 3. 둘 다 없는 경우 직접 더블클릭 방식으로 실행 브라우저 오픈
echo [안내] 컴퓨터에 서버 환경이 없어 파일을 직접 실행합니다.
echo (일부 최신 브라우저 보안에 따라 소리 효과 등이 생략될 수 있습니다.)
echo.
start "" "index.html"

:end
pause
