# 🎮 Face Gesture Control Game

## Tổng quan

Tính năng game điều khiển bằng cử chỉ khuôn mặt - T-Rex Runner (Chrome Dino Game) với face gesture control.

## 🎯 Mục đích

### Học thuật
- Ứng dụng Computer Vision vào Human-Computer Interaction (HCI)
- Gesture Recognition trong thời gian thực
- Accessibility technology (công nghệ hỗ trợ người khuyết tật)

### Thực tế
- Hands-free gaming (chơi game không cần tay)
- Proof of concept cho điều khiển thiết bị bằng khuôn mặt
- Demo ấn tượng cho đồ án

## 🎮 Gameplay

### Mục tiêu
- Khủng long chạy tự động từ trái sang phải
- Tránh chướng ngại vật (cactus và pterodactyl)
- Điểm số tăng theo thời gian sống sót
- Tốc độ tăng dần theo thời gian

### Điều khiển

| Cử chỉ | Hành động | Mục đích |
|--------|-----------|----------|
| 😮 Mở miệng | Nhảy (Jump) | Nhảy qua cactus |
| 😊 Cười | Cúi xuống (Duck) | Tránh pterodactyl bay |
| 👁️ Nhấp nháy | Bắt đầu/Restart | Khởi động game |

## 🏗️ Kiến trúc kỹ thuật

### Pipeline

```
Webcam → Capture Frame (30 FPS)
    ↓
Landmark Detection (MediaPipe)
    ↓
Gesture Recognition
    ├─ Mouth Open Detection (MAR > 0.5)
    ├─ Smile Detection (Happy > 70%)
    └─ Blink Detection (EAR < 0.21)
    ↓
Game Action
    ├─ Jump (velocityY = -12)
    ├─ Duck (height = 25)
    └─ Start/Restart
    ↓
Game Loop (60 FPS)
    ├─ Update Physics
    ├─ Spawn Obstacles
    ├─ Check Collisions
    └─ Render Canvas
```

### Công thức toán học

#### 1. Mouth Aspect Ratio (MAR)
```
MAR = vertical_distance / horizontal_distance

vertical = distance(mouth_top, mouth_bottom)
horizontal = distance(mouth_left, mouth_right)

MAR > 0.5 → Mouth Open → Jump
```

#### 2. Eye Aspect Ratio (EAR)
```
EAR = (||p2-p6|| + ||p3-p5||) / (2 * ||p1-p4||)

EAR < 0.21 → Eye Closed → Blink
```

#### 3. Game Physics
```
Gravity: 0.6 pixels/frame²
Jump Force: -12 pixels/frame
Ground Level: 200 pixels

Position Update:
velocityY += gravity
y += velocityY

Collision Detection:
if (dino.x < obstacle.x + obstacle.width &&
    dino.x + dino.width > obstacle.x &&
    dino.y < obstacle.y + obstacle.height &&
    dino.y + dino.height > obstacle.y)
    → Game Over
```

## 📁 Cấu trúc code

```
frontend/src/
├── components/
│   └── games/
│       └── DinoGame.jsx          # Game component chính
├── services/
│   └── liveness.js               # Gesture detection service
└── App.jsx                       # Tích hợp game mode

FaceRecognition/
├── gesture_controller.py         # Backend gesture recognition
└── liveness_detector.py          # Liveness detection module
```

## 🎨 UI/UX

### Layout
```
┌───────────────