/**
 * Custom hook for attendance functionality
 */

import { useState, useCallback } from 'react'
import attendanceService from '../services/attendance.js'

export const useAttendance = () => {
  const [isProcessing, setIsProcessing] = useState(false)
  const [lastResult, setLastResult] = useState(null)
  const [error, setError] = useState(null)

  // Recognize face
  const recognizeFace = useCallback(async (imageBlob) => {
    setIsProcessing(true)
    setError(null)

    try {
      const result = await attendanceService.recognizeFace(imageBlob)
      setLastResult(result)
      return result
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsProcessing(false)
    }
  }, [])

  // Check-in
  const checkIn = useCallback(async (imageBlob) => {
    setIsProcessing(true)
    setError(null)

    try {
      const result = await attendanceService.checkIn(imageBlob)
      setLastResult(result)
      return result
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsProcessing(false)
    }
  }, [])

  // Check-out
  const checkOut = useCallback(async (imageBlob) => {
    setIsProcessing(true)
    setError(null)

    try {
      const result = await attendanceService.checkOut(imageBlob)
      setLastResult(result)
      return result
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsProcessing(false)
    }
  }, [])

  // Clear results
  const clearResults = useCallback(() => {
    setLastResult(null)
    setError(null)
  }, [])

  return {
    isProcessing,
    lastResult,
    error,
    recognizeFace,
    checkIn,
    checkOut,
    clearResults
  }
}