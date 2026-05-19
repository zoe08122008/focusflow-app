@echo off
title FocusFlow - Mode mobile (4G/5G)
cd /d "%~dp0"

echo [1/2] Demarrage du serveur Vite (reseau local)...
start "FocusFlow Dev" cmd /k "npm run dev:mobile"

timeout /t 3 /nobreak >nul

echo [2/2] Creation du tunnel HTTPS public...
start "FocusFlow Tunnel" cmd /k "npm run share:mobile"

echo.
echo Ouvrez l'URL https://xxxxx.loca.lt affichee dans la fenetre "FocusFlow Tunnel"
echo sur votre telephone en donnees mobiles (4G/5G).
