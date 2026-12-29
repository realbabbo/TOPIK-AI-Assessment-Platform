@echo off
chcp 65001 > nul
where gcc >nul 2>nul || (start "" "검산.html" & exit /b 0)
gcc -std=c11 -O2 src\topik.c -lm -o "%TEMP%\topik-control.exe" || exit /b 1
"%TEMP%\topik-control.exe"
pause
