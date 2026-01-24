import { useEffect, useRef } from 'react'

/**
 * LandmarkOverlay Component - Face Mesh Visualization
 * Supports both MediaPipe (468 points) and InsightFace (106 2D + 68 3D points)
 */
export default function LandmarkOverlay({ landmarks, width, height, showLandmarks }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    // Set canvas size to match parent container
    const parent = canvas.parentElement
    if (!parent) return
    
    const rect = parent.getBoundingClientRect()
    canvas.width = rect.width
    canvas.height = rect.height

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (!showLandmarks || !landmarks || !landmarks.face_detected) {
      return
    }

    // Detect which method was used
    const method = landmarks.method || 'mediapipe'
    
    // Get landmarks based on method
    let all_landmarks = []
    if (method === 'insightface') {
      // InsightFace: use 2D 106 points
      all_landmarks = landmarks.landmarks?.['2d_106'] || []
    } else {
      // MediaPipe: use all 468 points
      all_landmarks = landmarks.all_landmarks || []
    }
    
    // MediaPipe/InsightFace returns coordinates in the original image space (pixels)
    // The backend receives the image at the webcam resolution (1280x720)
    // We need to scale from that resolution to the canvas size
    const imageWidth = width || 1280
    const imageHeight = height || 720
    
    // Calculate scale from image coordinates to canvas size
    const scaleX = canvas.width / imageWidth
    const scaleY = canvas.height / imageHeight

    console.log(`Canvas: ${canvas.width}x${canvas.height}, Image: ${imageWidth}x${imageHeight}, Scale: ${scaleX.toFixed(3)}x${scaleY.toFixed(3)}, Landmarks: ${all_landmarks.length}, Method: ${method}`)

    // Mirror canvas to match webcam
    ctx.save()
    ctx.scale(-1, 1)
    ctx.translate(-canvas.width, 0)

    // Enable smooth rendering
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    // Get grouped landmarks (for MediaPipe fallback)
    const { left_eye, right_eye, nose, mouth } = landmarks.landmarks || {}

    // Use all points if available, otherwise use grouped points
    const allPoints = all_landmarks.length > 0 
      ? all_landmarks 
      : [
          ...(left_eye || []),
          ...(right_eye || []),
          ...(nose || []),
          ...(mouth || [])
        ]

    console.log(`Drawing ${allPoints.length} landmark points with ${method}`)

    // Draw bounding box for InsightFace
    if (method === 'insightface' && landmarks.bbox) {
      const [x1, y1, x2, y2] = landmarks.bbox
      ctx.strokeStyle = 'rgba(0, 255, 0, 0.6)'
      ctx.lineWidth = 2
      ctx.strokeRect(x1 * scaleX, y1 * scaleY, (x2 - x1) * scaleX, (y2 - y1) * scaleY)
      
      // Draw age/gender label
      if (landmarks.attributes) {
        const { age, gender } = landmarks.attributes
        ctx.fillStyle = 'rgba(0, 255, 0, 0.8)'
        ctx.font = 'bold 16px Arial'
        ctx.fillText(`${gender}, ${age}y`, x1 * scaleX + 5, y1 * scaleY - 10)
      }
    }

    // Draw connections between nearby points (mesh effect)
    ctx.strokeStyle = method === 'insightface' ? 'rgba(0, 255, 0, 0.3)' : 'rgba(0, 255, 255, 0.2)'
    ctx.lineWidth = 0.5

    // Draw mesh connections for all 468 points
    if (all_landmarks.length > 0) {
      // Draw connections between consecutive points
      for (let i = 0; i < all_landmarks.length - 1; i++) {
        const x1 = all_landmarks[i].x * scaleX
        const y1 = all_landmarks[i].y * scaleY
        const x2 = all_landmarks[i + 1].x * scaleX
        const y2 = all_landmarks[i + 1].y * scaleY

        // Only draw if points are close enough (avoid long lines)
        const distance = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
        if (distance < 50) {
          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
          ctx.stroke()
        }
      }
    } else {
      // Fallback: Draw grouped features
      // Fallback: Draw grouped features
      const drawConnections = (points) => {
        for (let i = 0; i < points.length - 1; i++) {
          const x1 = points[i].x * scaleX
          const y1 = points[i].y * scaleY
          const x2 = points[i + 1].x * scaleX
          const y2 = points[i + 1].y * scaleY

          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
          ctx.stroke()
        }
        
        // Connect last to first to close the loop
        if (points.length > 2) {
          const x1 = points[points.length - 1].x * scaleX
          const y1 = points[points.length - 1].y * scaleY
          const x2 = points[0].x * scaleX
          const y2 = points[0].y * scaleY
          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
          ctx.stroke()
        }
      }

      // Draw connections for each feature
      if (left_eye && left_eye.length > 0) {
        ctx.strokeStyle = 'rgba(0, 255, 255, 0.4)'
        drawConnections(left_eye)
      }

      if (right_eye && right_eye.length > 0) {
        ctx.strokeStyle = 'rgba(0, 255, 255, 0.4)'
        drawConnections(right_eye)
      }

      if (nose && nose.length > 0) {
        ctx.strokeStyle = 'rgba(255, 255, 0, 0.4)'
        drawConnections(nose)
      }

      if (mouth && mouth.length > 0) {
        ctx.strokeStyle = 'rgba(255, 0, 255, 0.4)'
        drawConnections(mouth)
      }
    }

    // Draw all points with glow effect
    allPoints.forEach((point, index) => {
      const x = point.x * scaleX
      const y = point.y * scaleY

      // Different colors for different regions (if using all 468 points)
      let color = 'rgba(0, 255, 255, 0.6)' // Default cyan
      
      if (all_landmarks.length > 0) {
        // Color code different facial regions
        if (index < 100) color = 'rgba(0, 255, 255, 0.6)' // Face contour - cyan
        else if (index < 200) color = 'rgba(255, 255, 0, 0.6)' // Eyes - yellow
        else if (index < 300) color = 'rgba(255, 0, 255, 0.6)' // Nose - magenta
        else color = 'rgba(255, 100, 100, 0.6)' // Mouth - red
      }

      // Outer glow
      ctx.shadowBlur = 6
      ctx.shadowColor = color
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, 2, 0, 2 * Math.PI)
      ctx.fill()

      // Inner bright point
      ctx.shadowBlur = 2
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.beginPath()
      ctx.arc(x, y, 1, 0, 2 * Math.PI)
      ctx.fill()
    })

    ctx.shadowBlur = 0
    ctx.restore()

  }, [landmarks, width, height, showLandmarks])

  return (
    <canvas
      ref={canvasRef}
      style={{ 
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%', 
        height: '100%',
        pointerEvents: 'none',
        zIndex: 999
      }}
    />
  )
}
