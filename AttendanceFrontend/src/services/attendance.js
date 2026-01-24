/**
 * Attendance Service API
 */

import apiService from './api.js'

class AttendanceService {
  // Recognize face in image
  async recognizeFace(imageBlob) {
    const formData = new FormData()
    formData.append('frame', imageBlob, 'capture.jpg')
    
    return apiService.postFormData('/recognize', formData)
  }

  // Check-in attendance
  async checkIn(imageBlob) {
    const formData = new FormData()
    formData.append('frame', imageBlob, 'checkin.jpg')
    
    return apiService.postFormData('/checkin', formData)
  }

  // Check-out attendance
  async checkOut(imageBlob) {
    const formData = new FormData()
    formData.append('frame', imageBlob, 'checkout.jpg')
    
    return apiService.postFormData('/checkout', formData)
  }

  // Get attendance history
  async getHistory(filters = {}) {
    const params = {}
    
    if (filters.employeeId) {
      params.employee_id = filters.employeeId
    }
    
    if (filters.date) {
      params.date = filters.date
    }
    
    if (filters.limit) {
      params.limit = filters.limit
    }
    
    return apiService.get('/attendance/history', params)
  }

  // Get daily report
  async getDailyReport(date = null) {
    const params = {}
    
    if (date) {
      params.date = date
    }
    
    return apiService.get('/attendance/report', params)
  }

  // Get employee's current status (last check-in/out)
  async getEmployeeStatus(employeeId) {
    const history = await this.getHistory({
      employeeId,
      limit: 1
    })
    
    if (history.success && history.history.length > 0) {
      const lastRecord = history.history[0]
      return {
        success: true,
        status: lastRecord.action, // 'checkin' or 'checkout'
        timestamp: lastRecord.timestamp,
        isPresent: lastRecord.action === 'checkin'
      }
    }
    
    return {
      success: true,
      status: null,
      isPresent: false
    }
  }

  // Get today's attendance summary
  async getTodaySummary() {
    const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD
    return this.getDailyReport(today)
  }
}

// Create singleton instance
const attendanceService = new AttendanceService()

export default attendanceService