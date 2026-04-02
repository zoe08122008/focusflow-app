@echo off
title FocusFlow - Demarrage...
cd /d "C:\focusflow-app"

echo Demarrage de FocusFlow...
start "" /B node_modules\.bin\vite.cmd --host 0.0.0.0 --port 5173 --strictPort

echo Attente du serveur...
timeout /t 3 /nobreak >nul

start "" "http://localhost:5173"
