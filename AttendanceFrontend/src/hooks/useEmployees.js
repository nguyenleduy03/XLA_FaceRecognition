/**
 * Custom hook for employee management
 */

import { useState, useEffect, useCallback } from 'react'
import employeeService from '../services/employee.js'

export const useEmployees = (autoLoad = true) => {
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState(null)

  // Load employees
  const loadEmployees = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await employeeService.getEmployees()
      
      if (response.success) {
        setEmployees(response.employees)
        
        // Calculate stats
        const statsData = await employeeService.getEmployeeStats()
        setStats(statsData)
      } else {
        setError(response.message || 'Failed to load employees')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Register new employee
  const registerEmployee = useCallback(async (employeeData, images) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await employeeService.registerEmployee(employeeData, images)
      
      if (result.success) {
        // Reload employees list
        await loadEmployees()
      }
      
      return result
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [loadEmployees])

  // Delete employee
  const deleteEmployee = useCallback(async (employeeId) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await employeeService.deleteEmployee(employeeId)
      
      if (result.success) {
        // Remove from local state
        setEmployees(prev => prev.filter(emp => emp.employee_id !== employeeId))
        
        // Recalculate stats
        const statsData = await employeeService.getEmployeeStats()
        setStats(statsData)
      }
      
      return result
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Search employees
  const searchEmployees = useCallback((query) => {
    return employeeService.searchEmployees(employees, query)
  }, [employees])

  // Group employees by department
  const groupByDepartment = useCallback(() => {
    return employeeService.groupByDepartment(employees)
  }, [employees])

  // Get employee by ID
  const getEmployee = useCallback((employeeId) => {
    return employees.find(emp => emp.employee_id === employeeId)
  }, [employees])

  // Auto-load employees on mount
  useEffect(() => {
    if (autoLoad) {
      loadEmployees()
    }
  }, [autoLoad, loadEmployees])

  return {
    employees,
    isLoading,
    error,
    stats,
    loadEmployees,
    registerEmployee,
    deleteEmployee,
    searchEmployees,
    groupByDepartment,
    getEmployee
  }
}