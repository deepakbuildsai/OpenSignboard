@echo off
rem Double-click this file. If Windows warns you: More info, then Run anyway.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "setup\windows.ps1"
if errorlevel 1 pause
