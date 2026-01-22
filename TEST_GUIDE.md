# 🧪 HƯỚNG DẪN TEST HỆ THỐNG

## ✅ TRẠNG THÁI HIỆN TẠI

### Backend (Flask API)
- ✅ Đang chạy: `http://localhost:5001`
- ✅ Endpoint `/status`: Hoạt động
- ✅ Endpoint `/analyze`: Đã thêm
- ✅ CORS: Đã enable

### Frontend (React + Vite)
- ✅ Đang chạy: `http://localhost:3000`
- ✅ UI: Đã build
- ✅ Webcam integration: Sẵn sàng

---

## 🚀 CÁCH TEST

### Test 1: Kiểm tra Backend (Không cần webcam)

```bash
cd FaceRecognition
py test_simple.py
```

**Kết quả mong đợi:**
```
✅ Backend is running!
Response: {'message': 'Face Recognition API is active', 'status': 'running'}
```

---

### Test 2: Test với Webcam (Backend only)

```bash
cd FaceRecognition
py test_api.py
```

**Hướng dẫn:**
1. Webcam sẽ mở
2. Nhìn vào camera
3. Nhấn `C` để capture và phân tích
4. Xem kết quả trong terminal
5. Nhấn `Q` để thoát

**Kết quả mong đợi:**
```json
{
  "anti_spoof": {
    "label": "REAL",
    "confidence": 0.95
  },
  "analysis": {
    "emotion": {
      "happy": 85.5,
      "sad": 5.2,
      ...
    },
    "dominant_emotion": "happy",
    "age": 25,
    "gender": {
      "Man": 99.8,
      "Woman": 0.2
    },
    "dominant_gender": "Man"
  }
}
```

---

### Test 3: Test Full Stack (Frontend + Backend)

#### Bước 1: Mở trình duyệt
```
http://localhost:3000
```

#### Bước 2: Cho phép camera
- Browser sẽ hỏi quyền truy cập camera
- Click **"Allow"** / **"Cho phép"**

#### Bước 3: Bắt đầu phân tích
- Click nút **"Start Analysis"** (màu xanh)
- Webcam sẽ bắt đầu capture
- Kết quả hiển thị bên phải sau 2-3 giây

#### Bước 4: Kiểm tra kết quả
- **Anti-Spoofing Status**: REAL (xanh) hoặc FAKE (đỏ)
- **Emotion**: Happy, Sad, Angry, etc.
- **Demographics**: Gender, Age, Race

---

## 🧪 TEST CASES

### Test Case 1: Người thật
**Input:** Ngồi trước webcam
**Expected:**
- Anti-spoof: REAL (màu xanh)
- Emotion: Hiển thị cảm xúc
- Gender: Man/Woman
- Age: Số tuổi ước tính

### Test Case 2: Ảnh giả (Spoof Attack)
**Input:** Đưa ảnh in hoặc điện thoại hiển thị ảnh
**Expected:**
- Anti-spoof: FAKE (màu đỏ)
- Emotion: Không hiển thị
- Message: "SPOOF DETECTED"

### Test Case 3: Không có khuôn mặt
**Input:** Camera không thấy người
**Expected:**
- Waiting for analysis...
- Hoặc error message

### Test Case 4: Nhiều khuôn mặt
**Input:** 2+ người trong frame
**Expected:**
- Phân tích khuôn mặt đầu tiên
- Hoặc phân tích tất cả (tùy implementation)

---

## 🐛 TROUBLESHOOTING

### Lỗi 1: Backend không chạy
```
❌ Cannot connect to backend!
```
**Giải pháp:**
```bash
cd FaceRecognition
py VideoAuthenticator.py
```

### Lỗi 2: Frontend không kết nối được backend
```
Network Error / CORS Error
```
**Giải pháp:**
- Kiểm tra backend đang chạy: `http://localhost:5001/status`
- Kiểm tra CORS đã enable trong `VideoAuthenticator.py`

### Lỗi 3: Camera không hoạt động
```
Permission denied / Camera not found
```
**Giải pháp:**
- Cho phép camera trong browser settings
- Đóng các app khác đang dùng camera
- Thử browser khác (Chrome khuyến nghị)

### Lỗi 4: Anti-spoofing models không tìm thấy
```
FileNotFoundError: resources/anti_spoof_models
```
**Giải pháp:**
- Kiểm tra folder `FaceRecognition/resources/anti_spoof_models/` tồn tại
- Download models nếu thiếu

### Lỗi 5: DeepFace models chậm
```
First analysis takes 30-60 seconds
```
**Giải pháp:**
- Lần đầu chạy sẽ download models (~500MB)
- Chờ download xong
- Lần sau sẽ nhanh hơn

---

## 📊 PERFORMANCE METRICS

### Backend
- **First request**: 30-60s (download models)
- **Subsequent requests**: 2-5s per frame
- **Anti-spoofing**: ~500ms
- **DeepFace analysis**: ~1-2s

### Frontend
- **Frame capture**: 30 FPS
- **API call interval**: 2 seconds
- **UI update**: Real-time

---

## ✅ CHECKLIST TEST

- [ ] Backend `/status` hoạt động
- [ ] Backend `/analyze` hoạt động
- [ ] Frontend mở được
- [ ] Webcam hiển thị
- [ ] Click "Start Analysis" hoạt động
- [ ] Kết quả hiển thị đúng
- [ ] Anti-spoofing phát hiện REAL
- [ ] Anti-spoofing phát hiện FAKE (test với ảnh)
- [ ] Emotion hiển thị
- [ ] Gender hiển thị
- [ ] Age hiển thị

---

## 🎯 NEXT STEPS

Sau khi test thành công:

1. **Chụp screenshots** cho báo cáo
2. **Record video demo** (30-60 giây)
3. **Test với nhiều người** khác nhau
4. **Test spoof attacks** (ảnh in, video)
5. **Đo performance** (FPS, latency)
6. **Viết báo cáo** kết quả test

---

## 📞 SUPPORT

Nếu gặp lỗi:
1. Check terminal output (backend)
2. Check browser console (F12)
3. Check network tab (F12 → Network)
4. Đọc error message cẩn thận
