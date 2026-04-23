@echo off
chcp 65001 > nul
echo.
echo =============================================
echo   React Vite Build ^& Deploy to alohaserver4
echo =============================================
echo.

:: ────────────────────────────────────────────
:: 설정값
:: ────────────────────────────────────────────
set PROJECT_DIR=%~dp0
set REMOTE_USER=root
set REMOTE_HOST=alohaserver4.cafe24.com
set REMOTE_PATH=/var/www/krules/frontend/

:: 🔐 비밀번호 입력 (안 보이게)
for /f "delims=" %%p in ('powershell -Command "$p = Read-Host ''SSH Password'' -AsSecureString; $BSTR=[System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($p); [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)"') do set REMOTE_PASS=%%p

echo.

:: ────────────────────────────────────────────
:: [1] 빌드
:: ────────────────────────────────────────────
echo [1/2] 빌드 중...
cd /d %PROJECT_DIR%
call npm run build

if errorlevel 1 (
    echo.
    echo [오류] 빌드 실패! 에러를 확인하세요.
    pause
    exit /b 1
)

echo 빌드 완료 - dist/ 폴더 생성됨
echo.

:: ────────────────────────────────────────────
:: [2] 서버 업로드
:: ────────────────────────────────────────────
echo [2/2] 서버에 업로드 중...
pscp -pw %REMOTE_PASS% -r dist\* %REMOTE_USER%@%REMOTE_HOST%:%REMOTE_PATH%

if errorlevel 1 (
    echo.
    echo [오류] 업로드 실패! 서버 연결을 확인하세요.
    pause
    exit /b 1
)

:: ────────────────────────────────────────────
:: [3] 완료
:: ────────────────────────────────────────────
echo.
echo =============================================
echo   배포 완료!
echo   http://xn--3e0b91t.com 에서 확인하세요.
echo =============================================
echo.
pause