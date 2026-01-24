import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'
const LANDMARK_API_URL = import.meta.env.VITE_LANDMARK_API_URL || 'http://localhost:5002'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
})

const landmarkApi = axios.create({
  baseURL: LANDMARK_API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
})

/**
 * Convert base64 image to blob
 */
function base64ToBlob(base64, mimeType = 'image/jpeg') {
  const byteString = atob(base64.split(',')[1])
  const ab = new ArrayBuffer(byteString.length)
  const ia = new Uint8Array(ab)
  
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i)
  }
  
  return new Blob([ab], { type: mimeType })
}

/**
 * Capture and analyze frame from webcam
 */
export async function captureAndAnalyze(imageSrc) {
  try {
    const formData = new FormData()
    const blob = base64ToBlob(imageSrc)
    formData.append('frame', blob, 'frame.jpg')

    const response = await api.post('/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    })

    return response.data
  } catch (error) {
    console.error('API Error:', error)
    throw new Error(error.response?.data?.message || 'Analysis failed')
  }
}

/**
 * Detect facial landmarks from webcam frame
 * Uses separate landmark service on port 5002 with MediaPipe
 */
export async function detectLandmarks(imageSrc) {
  try {
    const formData = new FormData()
    const blob = base64ToBlob(imageSrc)
    formData.append('frame', blob, 'frame.jpg')

    const response = await landmarkApi.post('/landmark', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    })

    return response.data
  } catch (error) {
    console.error('Landmark API Error:', error)
    throw new Error(error.response?.data?.message || 'Landmark detection failed')
  }
}

/**
 * Detect facial landmarks and attributes using InsightFace
 * Returns 106 2D landmarks + 68 3D landmarks + age/gender
 */
export async function detectInsightFace(imageSrc) {
  try {
    const formData = new FormData()
    const blob = base64ToBlob(imageSrc)
    formData.append('frame', blob, 'frame.jpg')

    const response = await landmarkApi.post('/insightface', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    })

    return response.data
  } catch (error) {
    console.error('InsightFace API Error:', error)
    throw new Error(error.response?.data?.message || 'InsightFace detection failed')
  }
}

/**
 * Upload video file for analysis
 */
export async function uploadVideo(videoFile, referenceImage = null) {
  try {
    const formData = new FormData()
    formData.append('video', videoFile)
    
    if (referenceImage) {
      formData.append('reference', referenceImage)
    }

    const response = await api.post('/face_match', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    })

    return response.data
  } catch (error) {
    console.error('Upload Error:', error)
    throw new Error(error.response?.data?.message || 'Upload failed')
  }
}

/**
 * Get system status
 */
export async function getSystemStatus() {
  try {
    const response = await api.get('/status')
    return response.data
  } catch (error) {
    console.error('Status Error:', error)
    return { status: 'error', message: 'Cannot connect to backend' }
  }
}

export default api
