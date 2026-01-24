import { useRef, useState, useCallback, useEffect } from 'react'
import Webcam from 'react-webcam'
import { Camera, AlertTriangle } from 'lucide-react'
import { captureAndAnalyze, detectLandmarks, detectInsightFace } from '../../services/api'

export default function WebcamView({ isRecording, mode, onAnalysisComplete, showLandmarks = false, onLandmarkMetrics, triggerLandmarkDetection, triggerAnalysis, landmarkMethod = 'mediapipe' }) {
  const webcamRef = useRef(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const landmarkIntervalRef = useRef(null)
  const isAnalyzingRef = useRef(false) // Prevent duplicate calls
  const isDetectingLandmarkRef = useRef(false) // Prevent duplicate landmark calls

  const processFrame = useCallback(async () => {
    if (!webcamRef.current || isProcessing || isAnalyzingRef.current) return

    console.log('🎯 Processing frame... showLandmarks:', showLandmarks)
    
    isAnalyzingRef.current = true // Lock to prevent duplicate calls

    try {
      setIsProcessing(true)
      const imageSrc = webcamRef.current.getScreenshot()
      
      if (imageSrc) {
        // Validate image size
        const blob = await fetch(imageSrc).then(r => r.blob())
        
        // Check if image is too small or too large
        if (blob.size < 10000) {
          throw new Error('Image too small - check camera')
        }
        if (blob.size > 5000000) {
          throw new Error('Image too large - reduce quality')
        }
        
        console.log('📸 Calling analysis API...')
        
        // Only call analysis API (not landmark)
        const analysisResult = await captureAndAnalyze(imageSrc)
        
        console.log('✅ Analysis result:', analysisResult)
        
        onAnalysisComplete(analysisResult)
        
        setError(null) // Clear error on success
      }
    } catch (err) {
      console.error('Analysis error:', err)
      setError(err.message)
    } finally {
      setIsProcessing(false)
      // Release lock after a short delay to prevent rapid clicks
      setTimeout(() => {
        isAnalyzingRef.current = false
      }, 1000)
    }
  }, [isProcessing, onAnalysisComplete])

  // Separate function for landmark detection (manual trigger)
  const detectLandmarksManual = useCallback(async () => {
    if (!webcamRef.current) return

    console.log('🎯 Detecting landmarks manually with method:', landmarkMethod)

    try {
      const imageSrc = webcamRef.current.getScreenshot()
      
      if (imageSrc) {
        console.log('📸 Calling landmark API with method:', landmarkMethod)
        
        // Choose API based on selected method
        const landmarkResult = landmarkMethod === 'insightface' 
          ? await detectInsightFace(imageSrc)
          : await detectLandmarks(imageSrc)
        
        console.log('✅ Landmark result:', landmarkResult)
        
        if (landmarkResult) {
          // Pass full landmark data to parent
          if (onLandmarkMetrics) {
            onLandmarkMetrics({ ...landmarkResult, method: landmarkMethod })
          }
        }
      }
    } catch (err) {
      console.error('Landmark detection error:', err)
    }
  }, [onLandmarkMetrics, landmarkMethod])

  // Removed automatic interval completely - analysis only happens on manual Capture button click

  // Trigger landmark detection when showLandmarks changes to true
  useEffect(() => {
    if (showLandmarks) {
      console.log('🔘 Landmarks enabled - starting realtime tracking...')
      
      // Define detection function inline
      const detectLandmark = async () => {
        // Skip if previous request is still processing
        if (!webcamRef.current || isDetectingLandmarkRef.current) return

        isDetectingLandmarkRef.current = true

        try {
          const imageSrc = webcamRef.current.getScreenshot()
          
          if (imageSrc) {
            const landmarkResult = landmarkMethod === 'insightface' 
              ? await detectInsightFace(imageSrc)
              : await detectLandmarks(imageSrc)
            
            if (landmarkResult && onLandmarkMetrics) {
              onLandmarkMetrics({ ...landmarkResult, method: landmarkMethod })
            }
          }
        } catch (err) {
          console.error('Landmark detection error:', err)
        } finally {
          isDetectingLandmarkRef.current = false
        }
      }
      
      // Start realtime landmark tracking (every 100ms for smooth tracking - 10 FPS)
      // 10 FPS is optimal for gesture detection without overloading CPU
      detectLandmark() // Call immediately
      const interval = setInterval(detectLandmark, 100)
      landmarkIntervalRef.current = interval
      
      return () => {
        console.log('🔘 Cleaning up landmark interval')
        clearInterval(interval)
      }
    } else {
      console.log('🔘 Landmarks disabled - stopping tracking...')
      if (landmarkIntervalRef.current) {
        clearInterval(landmarkIntervalRef.current)
        landmarkIntervalRef.current = null
      }
    }
  }, [showLandmarks, landmarkMethod, onLandmarkMetrics])

  // Trigger landmark detection when button is clicked (single shot)
  useEffect(() => {
    if (triggerLandmarkDetection > 0) {
      console.log('🎯 Manual trigger detected:', triggerLandmarkDetection)
      detectLandmarksManual()
    }
  }, [triggerLandmarkDetection, detectLandmarksManual])

  // Trigger analysis when Capture button is clicked
  useEffect(() => {
    if (triggerAnalysis > 0) {
      console.log('📸 Analysis trigger detected:', triggerAnalysis)
      // Only process if not already analyzing
      if (!isAnalyzingRef.current) {
        processFrame()
      } else {
        console.log('⚠️ Already analyzing, skipping...')
      }
    }
  }, [triggerAnalysis, processFrame])

  if (mode === 'upload') {
    return (
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-8">
        <div className="text-center">
          <Camera className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Upload Mode</h3>
          <p className="text-gray-400 mb-4">Upload a video or image for analysis</p>
          <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
            Choose File
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Camera className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-semibold text-white">Live Camera Feed</h2>
        </div>
        {isRecording && (
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-red-400">Recording</span>
          </div>
        )}
      </div>

      {/* Webcam Container */}
      <div className="relative aspect-video bg-gray-900">
        <Webcam
          ref={webcamRef}
          audio={false}
          screenshotFormat="image/jpeg"
          screenshotQuality={0.95}
          className="w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
          videoConstraints={{
            width: 1280,
            height: 720,
            facingMode: "user"
          }}
        />

        {/* Processing Overlay */}
        {isProcessing && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-gray-800 px-6 py-3 rounded-lg flex items-center space-x-3">
              <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-white">Analyzing...</span>
            </div>
          </div>
        )}

        {/* Error Overlay */}
        {error && (
          <div className="absolute top-4 left-4 right-4 bg-red-500/90 backdrop-blur-sm px-4 py-3 rounded-lg flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-white" />
            <span className="text-white text-sm">{error}</span>
          </div>
        )}

        {/* Overlay Info */}
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
          <div className="bg-gray-900/80 backdrop-blur-sm px-4 py-2 rounded-lg">
            <div className="text-xs text-gray-400">Resolution</div>
            <div className="text-sm text-white font-mono">1280 x 720</div>
          </div>
          
          {isRecording && (
            <div className="bg-gray-900/80 backdrop-blur-sm px-4 py-2 rounded-lg">
              <div className="text-xs text-gray-400">Status</div>
              <div className="text-sm text-green-400 font-semibold">Active</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
