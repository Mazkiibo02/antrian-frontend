@echo off
echo Starting Queue Display Frontend Server...
echo.
echo Server akan berjalan di: http://localhost:8080
echo Backend harus berjalan di: http://localhost:8000
echo.
echo Tekan Ctrl+C untuk menghentikan server
echo.

REM Coba Python terlebih dahulu
python -m http.server 8080 2>nul
if %errorlevel% neq 0 (
    echo Python tidak ditemukan, mencoba PHP...
    php -S localhost:8080 2>nul
    if %errorlevel% neq 0 (
        echo PHP tidak ditemukan, mencoba Node.js...
        npx serve . -p 8080 2>nul
        if %errorlevel% neq 0 (
            echo Tidak ada server yang tersedia.
            echo Silakan install Python, PHP, atau Node.js
            pause
        )
    )
) 