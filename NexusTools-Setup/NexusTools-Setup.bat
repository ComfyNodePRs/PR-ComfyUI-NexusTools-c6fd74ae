@echo off
setlocal EnableExtensions DisableDelayedExpansion
rem ==========================================================================
rem  NexusTools - Setup & Model Manager (Windows 10 1803 or later, 11)
rem
rem  Double-click it where it is: ComfyUI\custom_nodes\<NexusTools folder>\
rem  NexusTools-Setup\. It works only on the ComfyUI installation that
rem  contains it, whatever the current folder, and never looks for another.
rem
rem  This launcher finds that installation and its Python (the Windows
rem  portable build: python_embeded next to the ComfyUI folder; a standard
rem  installation: ComfyUI\venv or ComfyUI\.venv; exactly one of them), then
rem  opens the window (NexusTools-Setup.ps1, Windows PowerShell and WPF).
rem  The execution policy is bypassed for that one process only: nothing is
rem  changed permanently. No administrator rights are needed.
rem ==========================================================================

rem ---- the ComfyUI installation that contains this file -------------------
for %%I in ("%~dp0.") do set "NT_SETUP=%%~fI"
for %%I in ("%NT_SETUP%\..") do set "PKG=%%~fI"
for %%I in ("%PKG%\..") do set "CN=%%~fI"
for %%I in ("%CN%") do set "CN_NAME=%%~nxI"
for %%I in ("%CN%\..") do set "NT_COMFY=%%~fI"
for %%I in ("%NT_COMFY%\..") do set "INST=%%~fI"
if /i not "%CN_NAME%"=="custom_nodes" goto :not_here
if not exist "%NT_COMFY%\main.py" goto :not_here
if not exist "%NT_COMFY%\folder_paths.py" goto :not_here
if not exist "%NT_SETUP%\NexusTools-Setup.ps1" goto :incomplete
if not exist "%NT_SETUP%\NexusTools-Setup.py" goto :incomplete

rem ---- its Python ----------------------------------------------------------
set "NT_PY="
set "PYN=0"
if exist "%INST%\python_embeded\python.exe" (
    set "NT_PY=%INST%\python_embeded\python.exe"
    set "NT_KIND=Windows portable"
    set "NT_BASE=%INST%"
    set /a PYN+=1
)
for %%V in (venv .venv) do if exist "%NT_COMFY%\%%V\Scripts\python.exe" (
    set "NT_PY=%NT_COMFY%\%%V\Scripts\python.exe"
    set "NT_KIND=standard, ComfyUI\%%V"
    set "NT_BASE=%NT_COMFY%"
    set /a PYN+=1
)
if not "%PYN%"=="1" goto :no_python

set "PS=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%PS%" goto :no_powershell
rem The window gets NT_COMFY, NT_PY, NT_KIND and NT_BASE from this environment.
start "" "%PS%" -NoLogo -NoProfile -NonInteractive -STA -ExecutionPolicy Bypass -WindowStyle Hidden -File "%NT_SETUP%\NexusTools-Setup.ps1"
exit /b 0

rem ---- refusals: shown in this console, nothing is changed ----------------
rem Paths are echoed in quotes (a & or ( ) in a folder name is then plain text), in UTF-8 (accents, other scripts).
:not_here
call :utf8
echo  NexusTools-Setup must be run from
echo    ComfyUI\custom_nodes\^<NexusTools folder^>\NexusTools-Setup\
echo  of a ComfyUI installation. This copy is in:
echo    "%NT_SETUP%"
echo  ComfyUI Desktop is not supported: install the models by hand (NexusTools Help, Model Downloads).
goto :fail

:incomplete
call :utf8
echo  NexusTools-Setup.ps1 or NexusTools-Setup.py is missing next to this file. Reinstall NexusTools.
goto :fail

:no_powershell
call :utf8
echo  Windows PowerShell was not found: "%PS%"
goto :fail

:no_python
call :utf8
if "%PYN%"=="0" echo  No Python environment was found for this ComfyUI. Looked for:
if not "%PYN%"=="0" echo  Several Python environments were found; the one ComfyUI uses is not certain:
for %%P in ("%INST%\python_embeded\python.exe" "%NT_COMFY%\venv\Scripts\python.exe" "%NT_COMFY%\.venv\Scripts\python.exe") do if "%PYN%"=="0" (echo    "%%~P") else if exist "%%~P" echo    "%%~P"
if not "%PYN%"=="0" echo  Remove or rename the environment that ComfyUI does not use, or install the models by hand.
goto :fail

:utf8
rem <nul: chcp can read standard input.
for /f "tokens=2 delims=:." %%C in ('chcp ^<nul') do set "OLDCP=%%C"
chcp 65001 >nul <nul
exit /b 0

:fail
echo.
echo  Nothing was changed.
pause
if defined OLDCP chcp %OLDCP% >nul <nul
exit /b 1