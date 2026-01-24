# 🧪 Game Test Mode - Adjustments

## 🔧 Thay đổi

### 1. Tắt chướng ngại vật
```javascript
// updateObstacles() - DISABLED
// Không spawn cactus và bird
// Game chạy mãi không kết thúc
```

### 2. Tắt collision detection
```javascript
// checkCollisions() - DISABLED
// Không kiểm tra va chạm
// Dino không bao giờ game over
```

### 3. Tăng MAR threshold
```javascript
// Trước: MAR > 0.5
// Sau:   MAR > 0.7

// Phải mở miệng TO hơn mới nhảy
```

### 4. Thêm MAR indicator
- Progress bar hiển thị độ mở miệng realtime
- Threshold line ở 70%
- Màu xanh khi đạt threshold
- Text hướng dẫn động

## 📊 MAR Values

| Trạng thái | MAR | Kết quả |
|------------|-----|---------|
| Miệng đóng | 0.0 - 0.3 | ❌ Không nhảy |
| Hơi mở | 0.3 - 0.5 | ❌ Không nhảy |
| Mở vừa | 0.5 - 0.7 | ⚠️ Gần đạt |
| **Mở to** | **0.7+** | ✅ **NHẢY!** |

## 🎯 Cách test

### Test Blink Detection:
1. Vào mode Game
2. Bật "Show (ON)"
3. Nhấp nháy 2 lần
4. Xem console log: "👁️ Blink detected"
5. Game start

### Test Mouth Open:
1. Game đang chơi
2. Xem thanh MAR
3. Mở miệng từ từ
4. Khi MAR > 0.7 → Thanh chuyển xanh
5. Dino nhảy
6. Console log: "⬆️ JUMP! MAR: 0.xxx"

### Test Smile:
1. Bật "Start Analysis"
2. Cười
3. Xem console log: "😊 Happy score: xx.x"
4. Khi > 70 → Dino cúi
5. Console log: "⬇️ DUCK! Happy: xx.x"

## 🐛 Troubleshooting

### Vấn đề: Miệng không mở nhưng vẫn nhảy
**Nguyên nhân**: Threshold quá thấp (0.5)
**Đã fix**: Tăng lên 0.7
**Kiểm tra**: Xem thanh MAR, phải > 0.7

### Vấn đề: Mở miệng to rồi mà không nhảy
**Nguyên nhân**: 
- Landmarks không detect mouth
- MAR calculation sai
**Debug**:
1. Xem console log có "👄 MAR: x.xxx" không
2. Xem thanh MAR có hiển thị không
3. Kiểm tra landmarks có mouth không

### Vấn đề: Nhảy liên tục không dừng
**Nguyên nhân**: Không có cooldown
**Giải pháp**: Đã có check `!game.dino.isJumping`

## 📈 Calibration

Nếu 0.7 vẫn quá dễ/khó, điều chỉnh:

```javascript
// Dễ hơn (0.6)
if (mar > 0.6 && !game.dino.isJumping && !game.dino.isDucking) {

// Khó hơn (0.8)
if (mar > 0.8 && !game.dino.isJumping && !game.dino.isDucking) {

// Rất khó (0.9)
if (mar > 0.9 && !game.dino.isJumping && !game.dino.isDucking) {
```

## 🎮 UI Changes

### Thêm:
- ⚠️ TEST MODE banner
- MAR progress bar
- Threshold indicator (red line at 70%)
- Real-time MAR value
- Status text ("Open mouth wider...")
- Last gesture display

### Console Logs:
```
👄 MAR: 0.456
👄 MAR: 0.623
👄 MAR: 0.734
⬆️ JUMP! MAR: 0.734
```

## 🔄 Để enable lại game bình thường

### 1. Uncomment obstacles:
```javascript
// updateObstacles()
// Bỏ comment dòng spawn obstacles
```

### 2. Uncomment collisions:
```javascript
// checkCollisions()
// Bỏ comment toàn bộ collision logic
```

### 3. Xóa TEST MODE banner:
```javascript
// Xóa dòng:
<div className="text-yellow-400 text-sm mt-1 font-bold">
  ⚠️ TEST MODE - No obstacles, no collisions
</div>
```

## ✅ Checklist Test

- [ ] Blink 2x → Start game
- [ ] MAR bar hiển thị
- [ ] MAR < 0.7 → Không nhảy
- [ ] MAR > 0.7 → Nhảy
- [ ] Console log hiển thị MAR
- [ ] Gesture indicator hiển thị "jump"
- [ ] Không có obstacles spawn
- [ ] Game không bao giờ game over
- [ ] Score tăng liên tục

## 🎓 Giá trị học thuật

### Threshold Tuning:
- Quá thấp → False positives (nhảy khi không muốn)
- Quá cao → False negatives (không nhảy khi muốn)
- 0.7 là sweet spot cho hầu hết người

### Visual Feedback:
- Progress bar giúp user hiểu cần mở miệng bao nhiêu
- Real-time feedback cải thiện UX
- Threshold line làm target rõ ràng

### Debug Tools:
- Console logs cho developers
- Visual indicators cho users
- Metrics display cho analysis

---

**Test mode giúp debug gesture detection dễ dàng hơn!** 🧪
