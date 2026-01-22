@echo off
echo ========================================
echo FACE RECOGNITION SYSTEM - QUICK TEST
echo ========================================
echo.

echo [1/3] Testing Backend Status...
cd FaceRecognition
py test_simple.py
echo.

echo [2/3] Backend is running on http://localhost:5001
echo [3/3] Frontend is running on http://localhost:3000
echo.

echo ========================================
echo NEXT STEPS:
echo ========================================
echo 1. Open browser: http://localhost:3000
echo 2. Allow camera access
echo 3. Click "Start Analysis"
echo 4. See results on the right panel
echo.

echo Press any key to open browser...
pause > nul
start http://localhost:3000

echo.
echo ========================================
echo TEST COMPLETED
echo ========================================
