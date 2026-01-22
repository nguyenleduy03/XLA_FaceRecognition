import { useRef, useState, useCallback } from 'react'

export function useWebcam() {
  const webcamRef = useRef(null)
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState(null)

  const capture = useCallback(() => {
    if (!webcamRef.current) {
      throw new Error('Webcam not ready')
    }
    return webcamRef.current.getScreenshot()
  }, [])

  const handleUserMedia = useCallback(() => {
    setIsReady(true)
    setError(null)
  }, [])

  const handleUserMediaError = useCallback((err) => {
    setIsReady(false)
    setError(err.message || 'Failed to access camera')
  }, [])

  return {
    webcamRef,
    isReady,
    error,
    capture,
    handleUserMedia,
    handleUserMediaError
  }
}
