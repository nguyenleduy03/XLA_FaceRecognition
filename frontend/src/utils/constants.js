// Webcam constraints
export const WEBCAM_CONSTRAINTS = {
  width: 1280,
  height: 720,
  facingMode: 'user',
  frameRate: { ideal: 30, max: 60 }
}

// Screenshot settings
export const SCREENSHOT_SETTINGS = {
  format: 'image/jpeg',
  quality: 0.95  // High quality for better anti-spoofing detection
}

// Processing intervals (ms)
export const PROCESSING_INTERVAL = 2000

// Image validation
export const IMAGE_VALIDATION = {
  minSize: 10000,      // 10KB minimum
  maxSize: 5000000,    // 5MB maximum
  minWidth: 640,
  minHeight: 480
}

// API endpoints
export const API_ENDPOINTS = {
  ANALYZE: '/analyze',
  FACE_MATCH: '/face_match',
  STATUS: '/status'
}
