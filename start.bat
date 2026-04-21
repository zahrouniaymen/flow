@echo off
title BNZ Connect - Industrial Management Platform
color 0A
echo.
echo  ╔══════════════════════════════════════════╗
echo  ║       BNZ Connect - Démarrage            ║
echo  ║   Industrial Management Platform         ║
echo  ╚══════════════════════════════════════════╝
echo.

:: Start backend server
echo [1/2] Démarrage du serveur backend (port 3001)...
start /B cmd /c "node server/index.js"
timeout /t 2 /nobreak >nul

:: Start frontend dev server
echo [2/2] Démarrage du frontend (port 5173)...
start /B cmd /c "npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo  ✅ BNZ Connect est prêt !
echo.
echo  🌐 Frontend : http://localhost:5173
echo  🔌 Backend  : http://localhost:3001
echo.
echo  Identifiants démo:
echo    Email    : oussema@bnz.tn
echo    Password : bnz
echo.
echo  Appuyez sur une touche pour ouvrir le navigateur...
pause >nul

start http://localhost:5173

echo.
echo  Pour arrêter, fermez cette fenêtre.
echo.
pause
