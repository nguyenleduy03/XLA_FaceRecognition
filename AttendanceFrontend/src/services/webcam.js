/**
 * Webcam utilities and services
 */

import { CAMERA_CONFIG } from '../utils/constants.js'

class WebcamService {
  constructor() {
    this.stream = null
    this.videoElement = null
  }

  // Initialize webcam
  async initialize(videoElement, constraints = CAMERA_CONFIG.VIDEO_CONSTRAINTS) {
    try {
      console.log('🎥 Initializing webcam...')
      
      this.videoElement = videoElement
      
      // Request camera access
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: constraints,
        audio: false
      })
      
      // Set video source
      videoElement.srcObject = this.stream
      
      // Wait for video to load
      await new Promise((resolve) => {
        videoElement.onloadedmetadata = resolve
      })
      
      console.log('✅ Webcam initialized successfully')
      
      return {
        success: true,
        stream: this.stream
      }
      
    } catch (error) {
      console.error('❌ Webcam initialization failed:', error)
      
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Capture image from video
  async captureImage(quality = CAMERA_CONFIG.CAPTURE_QUALITY) {
    if (!this.videoElement) {
      throw new Error('Video element not initialized')
    }

    try {
      // Create canvas
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      // Set canvas size to video size
      canvas.width = this.videoElement.videoWidth
      canvas.height = this.videoElement.videoHeight
      
      // Draw video frame to canvas
      ctx.drawImage(this.videoElement, 0, 0)
      
      // Convert to blob
      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, CAMERA_CONFIG.CAPTURE_FORMAT, quality)
      })
      
      console.log('📸 Image captured:', {
        size: `${canvas.width}x${canvas.height}`,
        fileSize: `${(blob.size / 1024).toFixed(1)}KB`
      })
      
      return blob
      
    } catch (error) {
      console.error('❌ Image capture failed:', error)
      throw error
    }
  }

  // Stop webcam
  stop() {
    if (this.stream) {
      console.log('🛑 Stopping webcam...')
      
      this.stream.getTracks().forEach(track => {
        track.stop()
      })
      
      this.stream = null
      
      if (this.videoElement) {
        this.videoElement.srcObject = null
      }
      
      console.log('✅ Webcam stopped')
    }
  }

  // Check camera availability
  static async checkAvailability() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      const cameras = devices.filter(device => device.kind === 'videoinput')
      
      return {
        available: cameras.length > 0,
        count: cameras.length,
        cameras: cameras.map(camera => ({
          id: camera.deviceId,
          label: camera.label || `Camera ${cameras.indexOf(camera) + 1}`
        }))
      }
      
    } catch (error) {
      console.error('❌ Camera check failed:', error)
      
      return {
        available: false,
        count: 0,
        cameras: [],
        error: error.message
      }
    }
  }

  // Get supported resolutions
  static getSupportedResolutions() {
    return [
      { width: 320, height: 240, label: '320x240 (QVGA)' },
      { width: 640, height: 480, label: '640x480 (VGA)' },
      { width: 800, height: 600, label: '800x600 (SVGA)' },
      { width: 1024, height: 768, label: '1024x768 (XGA)' },
      { width: 1280, height: 720, label: '1280x720 (HD)' },
      { width: 1920, height: 1080, label: '1920x1080 (Full HD)' }
    ]
  }

  // Convert blob to base64
  static async blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const base64 = reader.result.split(',')[1]
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  }

  // Validate image file
  static validateImageFile(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png']
    const maxSize = 5 * 1024 * 1024 // 5MB
    
    if (!validTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Invalid file type. Only JPG and PNG are allowed.'
      }
    }
    
    if (file.size > maxSize) {
      return {
        valid: false,
        error: 'File too large. Maximum size is 5MB.'
      }
    }
    
    return {
      valid: true
    }
  }
}

// Create singleton instance
const webcamService = new WebcamService()

export default webcamService