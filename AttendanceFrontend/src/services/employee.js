/**
 * Employee Service API
 */

import apiService from './api.js'

class EmployeeService {
  // Get all employees
  async getEmployees() {
    return apiService.get('/employees')
  }

  // Get employee by ID
  async getEmployee(employeeId) {
    return apiService.get(`/employee/${employeeId}`)
  }

  // Register new employee
  async registerEmployee(employeeData, images) {
    const formData = new FormData()
    
    // Add employee data
    formData.append('employee_id', employeeData.employee_id)
    formData.append('name', employeeData.name)
    formData.append('department', employeeData.department || '')
    formData.append('position', employeeData.position || '')
    formData.append('email', employeeData.email || '')
    formData.append('phone', employeeData.phone || '')
    
    // Add images
    images.forEach((image, index) => {
      if (image instanceof Blob) {
        formData.append(`image_${index}`, image, `face_${index}.jpg`)
      } else if (image instanceof File) {
        formData.append(`image_${index}`, image)
      }
    })
    
    return apiService.postFormData('/register', formData)
  }

  // Delete employee
  async deleteEmployee(employeeId) {
    return apiService.delete(`/employee/${employeeId}`)
  }

  // Update employee (if API supports it)
  async updateEmployee(employeeId, employeeData) {
    return apiService.put(`/employee/${employeeId}`, employeeData)
  }

  // Get employee statistics
  async getEmployeeStats() {
    const response = await this.getEmployees()
    
    if (response.success) {
      const employees = response.employees
      
      return {
        total: employees.length,
        withPhotos: employees.filter(emp => emp.embeddings_count > 0).length,
        withoutPhotos: employees.filter(emp => emp.embeddings_count === 0).length,
        departments: [...new Set(employees.map(emp => emp.department).filter(Boolean))],
        positions: [...new Set(employees.map(emp => emp.position).filter(Boolean))]
      }
    }
    
    return {
      total: 0,
      withPhotos: 0,
      withoutPhotos: 0,
      departments: [],
      positions: []
    }
  }

  // Search employees
  searchEmployees(employees, query) {
    if (!query) return employees
    
    const searchTerm = query.toLowerCase()
    
    return employees.filter(employee => 
      employee.name.toLowerCase().includes(searchTerm) ||
      employee.employee_id.toLowerCase().includes(searchTerm) ||
      (employee.department && employee.department.toLowerCase().includes(searchTerm)) ||
      (employee.position && employee.position.toLowerCase().includes(searchTerm)) ||
      (employee.email && employee.email.toLowerCase().includes(searchTerm))
    )
  }

  // Group employees by department
  groupByDepartment(employees) {
    const groups = {}
    
    employees.forEach(employee => {
      const dept = employee.department || 'No Department'
      if (!groups[dept]) {
        groups[dept] = []
      }
      groups[dept].push(employee)
    })
    
    return groups
  }
}

// Create singleton instance
const employeeService = new EmployeeService()

export default employeeService