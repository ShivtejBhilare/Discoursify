@echo off
echo Starting AI GD Platform...

echo 1. Stopping existing node/java processes (Taskkill might fail if not running, that's fine)...
taskkill /F /IM java.exe 2>nul
taskkill /F /IM node.exe 2>nul
taskkill /F /IM ngrok.exe 2>nul

echo.
echo 2. Starting Docker...
cd /d d:\Programming\CDAC\Project
docker-compose -f docker\docker-compose.yml up -d
echo.

echo 3. Starting Backend (Spring Boot)...
cd /d d:\Programming\CDAC\Project\backend
echo Performing clean build to ensure latest code changes are applied...
start "GD Backend" mvn clean spring-boot:run

echo.
echo Waiting 15 seconds for backend to initialize...
timeout /t 15

echo.
echo 4. Starting Frontend (Vite)...
cd /d d:\Programming\CDAC\Project\frontend-web
start "GD Frontend" npm run dev

echo.
echo 5. Starting Ngrok (Port 5174)...
"d:\Programming\CDAC\Project\frontend-web\node_modules\ngrok\bin\ngrok.exe" config add-authtoken 365scSjgTXadPmdhcMyk8Mts7pR_79RZymcCjYnmNd9ffNzwW
start "Ngrok Tunnel" "d:\Programming\CDAC\Project\frontend-web\node_modules\ngrok\bin\ngrok.exe" http https://localhost:5174

echo.
echo All services started! 
echo Docker: Started
echo Backend: https://localhost:8443
echo Frontend: http://localhost:5174
echo Ngrok: Check the Ngrok window for your public URL.
pause
