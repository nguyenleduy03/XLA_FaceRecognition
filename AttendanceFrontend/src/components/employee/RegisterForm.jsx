import { useState } from 'react'
import { User, Building, Briefcase, Mail, Phone, Camera, Check } from 'lucide-react'
import Button from '../common/Button'
import Alert from '../common/Alert'
import WebcamCapture from '../webcam/WebcamCapture'
import ImagePreview from '../webcam/ImagePreview'
import { validateEmployeeForm, validateImages } from '../../utils/validation'
import { generateEmployeeId } from '../../utils/helpers'

export default function RegisterForm({ onSubmit, onCancel, isLoading = false }) {
  const [formData, setFormData] = useState({
    employee_id: '',
    name: '',
    department: '',
    position: '',
    email: '',
    phone: ''
  })
  
  const [images, setImages] = useState([])
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState(1) // 1: Form, 2: Photos
  const [showWebcam, setShowWebcam] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const handleGenerateId = () => {
    const newId = generateEmployeeId()
    setFormData(prev => ({
      ...prev,
      employee_id: newId
    }))
  }

  const handleNextStep = () => {
    const validation = validateEmployeeForm(formData)
    
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }
    
    setErrors({})
    setStep(2)
  }

  const handleImageCapture = (imageBlob) => {
    if (images.length < 7) {
      setImages(prev => [...prev, imageBlob])
    }
  }

  const handleImageRemove = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const handleImagesClear = () => {
    setImages([])
  }

  const handleSubmit = async () => {
    // Validate images
    const imageValidation = validateImages(images)
    if (!imageValidation.isValid) {
      setErrors({ images: imageValidation.errors.join(', ') })
      return
    }

    try {
      await onSubmit(formData, images)
    } catch (error) {
      setErrors({ submit: error.message })
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-4">
          <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-primary-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>
              {step > 1 ? <Check className="w-4 h-4" /> : '1'}
            </div>
            <span className="font-medium">Employee Info</span>
          </div>
          
          <div className={`w-16 h-0.5 ${step > 1 ? 'bg-primary-600' : 'bg-gray-200'}`} />
          
          <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-primary-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>
              <Camera className="w-4 h-4" />
            </div>
            <span className="font-medium">Face Photos</span>
          </div>
        </div>
      </div>

      {/* Step 1: Employee Information */}
      {step === 1 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-6">Employee Information</h3>
          
          <div className="space-y-4">
            {/* Employee ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Employee ID *
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  name="employee_id"
                  value={formData.employee_id}
                  onChange={handleInputChange}
                  placeholder="e.g., EMP001"
                  className={`input-field flex-1 ${errors.employee_id ? 'border-red-500' : ''}`}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGenerateId}
                  className="px-3"
                >
                  Generate
                </Button>
              </div>
              {errors.employee_id && (
                <p className="text-red-500 text-sm mt-1">{errors.employee_id}</p>
              )}
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter full name"
                  className={`input-field pl-10 ${errors.name ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  placeholder="e.g., Engineering, HR, Sales"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Position */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position
              </label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  placeholder="e.g., Software Engineer, Manager"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="employee@company.com"
                  className={`input-field pl-10 ${errors.email ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="0123456789"
                  className={`input-field pl-10 ${errors.phone ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 mt-6">
            <Button
              variant="outline"
              onClick={onCancel}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleNextStep}
              className="flex-1"
            >
              Next: Add Photos
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Face Photos */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Instructions */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Face Recognition Setup</h3>
            <Alert
              type="info"
              title="Photo Requirements"
              message="Capture 3-7 clear face photos from different angles. Look directly at the camera with good lighting for best results."
            />
          </div>

          {/* Webcam */}
          {showWebcam && (
            <div className="card">
              <WebcamCapture
                onCapture={handleImageCapture}
                autoStart={true}
                aspectRatio="4:3"
              />
            </div>
          )}

          {/* Toggle Webcam */}
          {!showWebcam && (
            <div className="card text-center py-8">
              <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">
                Ready to capture face photos
              </h4>
              <p className="text-gray-600 mb-4">
                We'll help you capture multiple angles for better recognition
              </p>
              <Button onClick={() => setShowWebcam(true)}>
                Start Camera
              </Button>
            </div>
          )}

          {/* Image Preview */}
          <div className="card">
            <ImagePreview
              images={images}
              onRemove={handleImageRemove}
              onClear={handleImagesClear}
              maxImages={7}
            />
          </div>

          {/* Error Messages */}
          {errors.images && (
            <Alert
              type="error"
              title="Photo Error"
              message={errors.images}
            />
          )}

          {errors.submit && (
            <Alert
              type="error"
              title="Registration Failed"
              message={errors.submit}
            />
          )}

          {/* Actions */}
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setStep(1)}
              disabled={isLoading}
            >
              Back
            </Button>
            
            <Button
              onClick={handleSubmit}
              loading={isLoading}
              disabled={images.length < 3}
              className="flex-1"
            >
              Register Employee
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}