import { useEffect, useRef } from 'react'
import { Scan } from 'lucide-react'

export default function LandmarkVisualization({ landmarks, method = 'mediapipe' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!landmarks || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    // Set canvas size
    const size = 600 // Large square canvas
    canvas.width = size
    canvas.height = size

    // Clear canvas
    ctx.fillStyle = '#1f2937' // gray-800
    ctx.fillRect(0, 0, size, size)

    // Draw landmarks
    if (method === 'mediapipe' && landmarks.all_landmarks) {
      drawMediaPipeLandmarks(ctx, landmarks.all_landmarks, size)
    } else if (method === 'insightface' && landmarks.landmarks) {
      drawInsightFaceLandmarks(ctx, landmarks.landmarks, size)
    }

  }, [landmarks, method])

  const drawMediaPipeLandmarks = (ctx, landmarkData, size) => {
    // MediaPipe has 468 landmarks
    const points = landmarkData

    if (!points || points.length === 0) return

    // Find bounding box to center and scale the face
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    points.forEach(point => {
      minX = Math.min(minX, point.x)
      minY = Math.min(minY, point.y)
      maxX = Math.max(maxX, point.x)
      maxY = Math.max(maxY, point.y)
    })

    // Calculate scale and offset to fit and center the face
    const faceWidth = maxX - minX
    const faceHeight = maxY - minY
    const scale = Math.min(size / faceWidth, size / faceHeight) * 0.8
    const offsetX = (size - faceWidth * scale) / 2 - minX * scale
    const offsetY = (size - faceHeight * scale) / 2 - minY * scale

    // Batch draw all points by color for better performance
    const pointsByColor = {
      '#f59e0b': [], // Face oval - amber
      '#10b981': [], // Eyes - green
      '#8b5cf6': [], // Eyebrows - purple
      '#ef4444': [], // Nose - red
      '#ec4899': [], // Lips - pink
      '#60a5fa': []  // Other - blue
    }

    // Group points by color
    points.forEach((point, index) => {
      const x = size - (point.x * scale + offsetX)
      const y = point.y * scale + offsetY

      let color = '#60a5fa'
      if (index < 17) color = '#f59e0b'
      else if (index >= 33 && index <= 133) color = '#10b981'
      else if (index >= 263 && index <= 362) color = '#10b981'
      else if (index >= 70 && index <= 105) color = '#8b5cf6'
      else if (index >= 300 && index <= 336) color = '#8b5cf6'
      else if (index >= 1 && index <= 4) color = '#ef4444'
      else if (index >= 61 && index <= 291) color = '#ec4899'

      pointsByColor[color].push({ x, y })
    })

    // Draw all points of same color together (batch rendering)
    Object.entries(pointsByColor).forEach(([color, colorPoints]) => {
      if (colorPoints.length === 0) return
      
      ctx.fillStyle = color
      ctx.beginPath()
      colorPoints.forEach(({ x, y }) => {
        ctx.moveTo(x + 1.5, y)
        ctx.arc(x, y, 1.5, 0, 2 * Math.PI)
      })
      ctx.fill()
    })

    // Draw info text
    ctx.fillStyle = '#9ca3af'
    ctx.font = '14px monospace'
    ctx.fillText(`MediaPipe: ${points.length} landmarks`, 10, 25)
  }

  const drawInsightFaceLandmarks = (ctx, landmarkData, size) => {
    // InsightFace has 106 2D + 68 3D landmarks
    const points = landmarkData

    if (!points || points.length === 0) return

    // Similar scaling logic
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    points.forEach(point => {
      const x = point.x || point[0]
      const y = point.y || point[1]
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    })

    const faceWidth = maxX - minX
    const faceHeight = maxY - minY
    const scale = Math.min(size / faceWidth, size / faceHeight) * 0.8
    const offsetX = (size - faceWidth * scale) / 2 - minX * scale
    const offsetY = (size - faceHeight * scale) / 2 - minY * scale

    // Draw points
    points.forEach((point, index) => {
      // Mirror X coordinate
      const x = size - ((point.x || point[0]) * scale + offsetX)
      const y = (point.y || point[1]) * scale + offsetY

      // Color code
      let color = '#60a5fa'
      if (index < 33) color = '#f59e0b' // Face contour
      else if (index < 42) color = '#10b981' // Left eye
      else if (index < 51) color = '#10b981' // Right eye
      else if (index < 68) color = '#ec4899' // Mouth

      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, 3, 0, 2 * Math.PI)
      ctx.fill()
    })

    ctx.fillStyle = '#9ca3af'
    ctx.font = '14px monospace'
    ctx.fillText(`InsightFace: ${points.length} landmarks`, 10, 25)
  }

  if (!landmarks) {
    return (
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-8">
        <div className="flex flex-col items-center justify-center h-[600px] text-gray-500">
          <Scan className="w-16 h-16 mb-4" />
          <p className="text-lg">No landmarks detected</p>
          <p className="text-sm mt-2">Click "Detect" or enable "Show" to visualize landmarks</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Scan className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Landmark Visualization</h2>
        </div>
        <div className="text-sm text-gray-400">
          Method: <span className="text-white font-semibold">{method}</span>
        </div>
      </div>

      {/* Canvas */}
      <div className="p-6 flex items-center justify-center bg-gray-900">
        <canvas
          ref={canvasRef}
          className="rounded-lg border border-gray-700"
        />
      </div>

      {/* Legend */}
      <div className="px-6 py-4 border-t border-gray-700 grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <span className="text-gray-300">Face Contour</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-gray-300">Eyes</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-purple-500"></div>
          <span className="text-gray-300">Eyebrows</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span className="text-gray-300">Nose</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-pink-500"></div>
          <span className="text-gray-300">Lips</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-blue-400"></div>
          <span className="text-gray-300">Other</span>
        </div>
      </div>
    </div>
  )
}
