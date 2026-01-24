# Cài đặt Landmark Service - Môi trường riêng

## Vấn đề

MediaPipe và TensorFlow có conflict về protobuf version, không thể cài chung môi trường.

## Giải pháp: Tạo môi trường Python riêng

### Bước 1: Cài Python venv (nếu chưa có)

```bash
python -m pip install virtualenv
```

### Bước 2: Tạo môi trường ảo

```bash
cd LandmarkService
python -m venv venv
```

### Bước 3: Kích hoạt môi trường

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

### Bước 4: Cài dependencies

```bash
pip install -r requirements.txt
```

### Bước 5: Chạy service

```bash
python landmark_api.py
```

Service sẽ chạy trên `http://localhost:5002`

### Bước 6: Tắt môi trường (khi xong)

```bash
deactivate
```

## Script tự động (Windows)

Tạo file `start_venv.bat`:

```batch
@echo off
echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Starting Landmark Service...
python landmark_api.py

pause
```

Chạy:
```bash
start_venv.bat
```

## Kiểm tra

Sau khi service chạy, test:

```bash
curl http://localhost:5002/status
```

Kết quả mong đợi:
```json
{
  "status": "running",
  "service": "Landmark Detection Service",
  "method": "MediaPipe Face Mesh",
  "landmarks": 468,
  "port": 5002
}
```

## Lưu ý

- **KHÔNG** cài TensorFlow trong môi trường này
- **KHÔNG** cài DeepFace trong môi trường này
- Chỉ cài MediaPipe + Flask + OpenCV
- Môi trường này hoàn toàn độc lập với backend chính
