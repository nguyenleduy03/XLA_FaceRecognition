/**
 * Custom hook for webcam functionality
 */

import { useState, useRef, useEffect } from 'react'
import webcamService from '../services/webcam.js'

export const useWebcam = (autoStart = false) => {
  const [isActive, setIsActive] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [stream, setStream] = useState(null)
  
  const videoRef = useRef(null)

  // Start webcam
  const startWebcam = async (constraints) => {
    if (isActive) return

    setIsLoading(true)
    setError(null)

    try {
      const result = await webcamService.initialize(videoRef.current, constraints)
      
      if (result.success) {
        setIsActive(true)
        setStream(result.stream)
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Stop webcam
  const stopWebcam = () => {
    webcamService.stop()
    setIsActive(false)
    setStream(null)
    setError(null)
  }

  // Capture image
  const captureImage = async (quality) => {
    if (!isActive) {
      throw new Error('Webcam is not active')
    }

    try {
      return await webcamService.captureImage(quality)
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  // Auto-start webcam if requested
  useEffect(() => {
    if (autoStart) {
      startWebcam()
    }

    // Cleanup on unmount
    return () => {
      stopWebcam()
    }
  }, [autoStart])

  return {
    videoRef,
    isActive,
    isLoading,
    error,
    stream,
    startWebcam,
    stopWebcam,
    captureImage
  }
}