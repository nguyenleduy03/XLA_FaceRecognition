import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import EmployeeList from '../components/employee/EmployeeList'
import RegisterForm from '../components/employee/RegisterForm'
import Modal from '../components/common/Modal'
import Alert, { Toast } from '../components/common/Alert'
import { useEmployees } from '../hooks/useEmployees'

export default function Employees() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showRegisterModal, setShowRegisterModal] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [toast, setToast] = useState(null)

  const {
    employees,
    isLoading,
    error,
    registerEmployee,
    deleteEmployee
  } = useEmployees()

  // Check URL params for actions
  useEffect(() => {
    const action = searchParams.get('action')
    if (action === 'add') {
      setShowRegisterModal(true)
      // Clear the URL param
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  const handleAddEmployee = () => {
    setShowRegisterModal(true)
  }

  const handleRegisterSubmit = async (employeeData, images) => {
    try {
      const result = await registerEmployee(employeeData, images)
      
      if (result.success) {
        setShowRegisterModal(false)
        setToast({
          type: 'success',
          title: 'Employee Registered',
          message: `${employeeData.name} has been successfully registered with ${images.length} face images.`
        })
      } else {
        throw new Error(result.message || 'Registration failed')
      }
    } catch (error) {
      // Error is handled by the RegisterForm component
      throw error
    }
  }

  const handleDeleteEmployee = async (employeeId) => {
    try {
      const result = await deleteEmployee(employeeId)
      
      if (result.success) {
        setToast({
          type: 'success',
          title: 'Employee Deleted',
          message: 'Employee has been successfully removed from the system.'
        })
      } else {
        throw new Error(result.message || 'Delete failed')
      }
    } catch (error) {
      setToast({
        type: 'error',
        title: 'Delete Failed',
        message: error.message
      })
    }
  }

  const handleViewEmployee = (employee) => {
    setSelectedEmployee(employee)
  }

  const handleCloseRegisterModal = () => {
    setShowRegisterModal(false)
  }

  const handleCloseEmployeeDetail = () => {
    setSelectedEmployee(null)
  }

  return (
    <div>
      {/* Main Content */}
      <EmployeeList
        employees={employees}
        isLoading={isLoading}
        error={error}
        onAdd={handleAddEmployee}
        onDelete={handleDeleteEmployee}
        onView={handleViewEmployee}
      />

      {/* Register Employee Modal */}
      <Modal
        isOpen={showRegisterModal}
        onClose={handleCloseRegisterModal}
        title="Register New Employee"
        size="xl"
      >
        <RegisterForm
          onSubmit={handleRegisterSubmit}
          onCancel={handleCloseRegisterModal}
          isLoading={isLoading}
        />
      </Modal>

      {/* Employee Detail Modal */}
      <Modal
        isOpen={!!selectedEmployee}
        onClose={handleCloseEmployeeDetail}
        title="Employee Details"
        size="lg"
      >
        {selectedEmployee && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Employee ID</label>
                <p className="mt-1 text-sm text-gray-900">{selectedEmployee.employee_id}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <p className="mt-1 text-sm text-gray-900">{selectedEmployee.name}</p>
              </div>
              
              {selectedEmployee.department && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Department</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedEmployee.department}</p>
                </div>
              )}
              
              {selectedEmployee.position && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Position</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedEmployee.position}</p>
                </div>
              )}
              
              {selectedEmployee.email && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedEmployee.email}</p>
                </div>
              )}
              
              {selectedEmployee.phone && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedEmployee.phone}</p>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Face Recognition Status
              </label>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Face Images Registered:</span>
                  <span className="font-medium">{selectedEmployee.embeddings_count}</span>
                </div>
                
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all"
                      style={{ width: `${Math.min((selectedEmployee.embeddings_count / 7) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {selectedEmployee.embeddings_count >= 5 
                      ? '✅ Optimal for recognition' 
                      : selectedEmployee.embeddings_count >= 3
                      ? '⚠️ Minimum for recognition'
                      : '❌ Need more images'
                    }
                  </p>
                </div>
              </div>
            </div>

            {selectedEmployee.created_at && (
              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-gray-700">Registration Date</label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(selectedEmployee.created_at).toLocaleString('vi-VN')}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Toast Notifications */}
      {toast && (
        <Toast
          type={toast.type}
          title={toast.title}
          message={toast.message}
          isVisible={true}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}