# 📦 Installation Guide - Attendance Service

## Prerequisites

- Python 3.8+
- pip
- Virtual environment (recommended)

## Step-by-step Installation

### 1. Navigate to service directory

```bash
cd AttendanceService
```

### 2. Create virtual environment

```bash
python -m venv venv
```

### 3. Activate virtual environment

**Windows CMD:**
```bash
venv\Scripts\activate.bat
```

**Windows PowerShell:**
```bash
venv\Scripts\Activate.ps1
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

**Note:** First installation will take 5-10 minutes as it downloads:
- TensorFlow (~500MB)
- DeepFace models (~100MB)
- Other dependencies

### 5. Verify installation

```bash
python -c "import flask; import deepface; print('✅ All dependencies installed!')"
```

### 6. Run service

```bash
python attendance_api.py
```

You should see:
```
🎯 Attendance Service Starting...
📍 Port: 5003
✅ Database initialized
✅ FaceRecognizer initialized
✅ Attendance Service ready!
📡 Listening on http://0.0.0.0:5003
```

### 7. Test service

Open browser: `http://localhost:5003/status`

You should see JSON response:
```json
{
  "status": "running",
  "service": "Attendance Service",
  "port": 5003
}
```

## Quick Start (Windows)

Just run:
```bash
start_venv.bat
```

This script will:
1. Create venv if not exists
2. Activate venv
3. Install dependencies if needed
4. Start service

## Troubleshooting

### Error: No module named 'flask'

Solution:
```bash
pip install -r requirements.txt
```

### Error: TensorFlow not found

Solution:
```bash
pip install tf-keras==2.16.0
```

### Error: Port 5003 already in use

Solution:
```bash
# Windows
netstat -ano | findstr :5003
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5003 | xargs kill -9
```

### Error: DeepFace model download failed

Solution:
- Check internet connection
- Models will be downloaded to `~/.deepface/weights/`
- Retry running the service

## Uninstall

```bash
# Deactivate venv
deactivate

# Remove venv
rmdir /s venv  # Windows
rm -rf venv    # Linux/Mac

# Remove database
rmdir /s data  # Windows
rm -rf data    # Linux/Mac
```

## Next Steps

After installation:
1. Read [README.md](README.md) for API documentation
2. Test API endpoints with Postman or curl
3. Integrate with frontend
