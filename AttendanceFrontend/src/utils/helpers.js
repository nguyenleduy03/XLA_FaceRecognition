/**
 * Utility helper functions
 */

// Format date and time
export const formatDateTime = (dateString) => {
  const date = new Date(dateString)
  return {
    date: date.toLocaleDateString('vi-VN'),
    time: date.toLocaleTimeString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }),
    full: date.toLocaleString('vi-VN')
  }
}

// Format confidence score
export const formatConfidence = (confidence) => {
  return `${(confidence * 100).toFixed(1)}%`
}

// Get confidence level
export const getConfidenceLevel = (confidence) => {
  if (confidence >= 0.8) return 'high'
  if (confidence >= 0.7) return 'medium'
  return 'low'
}

// Get confidence color
export const getConfidenceColor = (confidence) => {
  if (confidence >= 0.8) return 'text-green-600'
  if (confidence >= 0.7) return 'text-yellow-600'
  return 'text-red-600'
}

// Convert canvas to blob
export const canvasToBlob = (canvas, quality = 0.8) => {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', quality)
  })
}

// Convert blob to base64
export const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

// Capture image from video element
export const captureImageFromVideo = async (videoElement) => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  
  canvas.width = videoElement.videoWidth
  canvas.height = videoElement.videoHeight
  
  ctx.drawImage(videoElement, 0, 0)
  
  const blob = await canvasToBlob(canvas)
  return blob
}

// Validate employee ID format
export const validateEmployeeId = (id) => {
  const pattern = /^[A-Z0-9]{3,10}$/
  return pattern.test(id)
}

// Validate email format
export const validateEmail = (email) => {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return pattern.test(email)
}

// Validate phone format (Vietnamese)
export const validatePhone = (phone) => {
  const pattern = /^(0|\+84)[0-9]{9,10}$/
  return pattern.test(phone)
}

// Generate random employee ID
export const generateEmployeeId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// Debounce function
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Check if service is online
export const checkServiceStatus = async (url) => {
  try {
    const response = await fetch(`${url}/status`, {
      method: 'GET',
      timeout: 5000
    })
    return response.ok
  } catch (error) {
    return false
  }
}