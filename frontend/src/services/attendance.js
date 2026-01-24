/**
 * Attendance Service API
 * Communicates with AttendanceService backend on port 5003
 */

const ATTENDANCE_API_BASE = 'http://localhost:5003'

class AttendanceAPI {
  /**
   * Check service status
   */
  async getStatus() {
    try {
      const response = await fetch(`${ATTENDANCE_API_BASE}/status`)
      return await response.json()
    } catch (error) {
      console.error('❌ Attendance service status error:', error)
      throw error
    }
  }

  /**
   * Register new employee with face images
   */
  async registerEmployee(employeeData, images) {
    try {
      const formData = new FormData()
      
      // Add employee data
      formData.append('employee_id', employeeData.employee_id)
      formData.append('name', employeeData.name)
      formData.append('department', employeeData.department || '')
      formData.append('position', employeeData.position || '')
      formData.append('email', employeeData.email || '')
      formData.append('phone', employeeData.phone || '')
      
      // Add images
      images.forEach((image