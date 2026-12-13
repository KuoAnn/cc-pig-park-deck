@echo off
rem Presentation mode: open the deck full screen in a separate Edge window with autoplay sound allowed
chcp 65001 >nul
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
start "" "%EDGE%" --user-data-dir="%TEMP%\cc-pig-deck-profile" --autoplay-policy=no-user-gesture-required --no-first-run --start-fullscreen "%~dp0index.html"
