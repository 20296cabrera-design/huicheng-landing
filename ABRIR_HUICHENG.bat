@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %ERRORLEVEL% EQU 0 goto PY
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 goto PYTHON
echo No se encontro Python en este equipo.
echo Abre esta carpeta en Visual Studio Code e instala la extension Live Server.
echo Luego haz clic derecho sobre index.html y selecciona Open with Live Server.
pause
exit /b 1
:PY
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8000/index.html"
py -m http.server 8000 --bind 127.0.0.1
exit /b
:PYTHON
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8000/index.html"
python -m http.server 8000 --bind 127.0.0.1
