import { useState } from 'react'
import { User, Mail, Phone, Building, Briefcase, Trash2, Eye, Camera } from 'lucide-react'
import Button from '../common/Button'
import Modal from '../common/Modal'
import { formatDateTime } from '../../utils/helpers'

export default function EmployeeCard({ employee, onDelete, onView }) {
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete(employee.employee_id)
      setShowDeleteModal(false)
    } catch (error) {
      console.error('Delete failed:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  const getStatusColor = (embeddingsCount) => {
    if (embeddingsCount >= 5) return 'text-green-600 bg-green-100'
    if (embeddingsCount >= 3) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  const getStatusText = (embeddingsCount) => {
    if (embeddingsCount >= 5) return 'Ready'
    if (embeddingsCount >= 3) return 'Minimum'
    return 'Need more photos'
  }

  return (
    <>
      <div className="card hover:shadow-md transition-shadow">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {employee.name}
              </h3>
              <p className="text-sm text-gray-500">
                ID: {employee.employee_id}
              </p>
            </div>
          </div>

          {/* Status Badge */}
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(employee.embeddings_count)}`}>
            {getStatusText(employee.embeddings_count)}
          </div>
        </div>

        {/* Details */}
        <div className="space-y-2 mb-4">
          {employee.department && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Building className="w-4 h-4" />
              <span>{employee.department}</span>
            </div>
          )}
          
          {employee.position && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Briefcase className="w-4 h-4" />
              <span>{employee.position}</span>
            </div>
          )}
          
          {employee.email && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Mail className="w-4 h-4" />
              <span>{employee.email}</span>
            </div>
          )}
          
          {employee.phone && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Phone className="w-4 h-4" />
              <span>{employee.phone}</span>
            </div>
          )}
        </div>

        {/* Face Images Info */}
        <div className="flex items-center space-x-2 mb-4 p-3 bg-gray-50 rounded-lg">
          <Camera className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-600">
            {employee.embeddings_count} face images registered
          </span>
        </div>

        {/* Registration Date */}
        {employee.created_at && (
          <div className="text-xs text-gray-500 mb-4">
            Registered: {formatDateTime(employee.created_at).full}
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onView && onView(employee)}
            className="flex-1 flex items-center justify-center space-x-2"
          >
            <Eye className="w-4 h-4" />
            <span>View</span>
          </Button>
          
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center space-x-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Employee"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete <strong>{employee.name}</strong>? 
            This action cannot be undone and will remove all face recognition data.
          </p>
          
          <div className="flex space-x-3 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={isDeleting}
            >
              Delete Employee
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}