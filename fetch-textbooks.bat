@echo off
chcp 65001 >nul
cd /d "%~dp0"
python tools\fetch_textbooks.py %*
pause
