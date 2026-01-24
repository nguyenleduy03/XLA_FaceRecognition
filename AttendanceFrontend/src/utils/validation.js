/**
 * Form validation utilities
 */

// Employee registration validation
export const validateEmployeeForm = (data) => {
  const errors = {}

  // Employee ID validation
  if (!data.employee_id) {
    errors.employee_id = 'Employee ID is required'
  } else if (!/^[A-Z0-9]{3,10}$/.test(data.employee_id)) {
    errors.employee_id = 'Employee ID must be 3-10 characters (A-Z, 0-9)'
  }

  // Name validation
  if (!data.name) {
    errors.name = 'Name is required'
  } else if (data.name.length < 2) {
    errors.name = 'Name must be at least 2 characters'
  } else if (data.name.length > 50) {
    errors.name = 'Name must be less than 50 characters'
  }

  // Email validation (optional)
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Invalid email format'
  }

  // Phone validation (optional)
  if (data.phone && !/^(0|\+84)[0-9]{9,10}$/.test(data.phone)) {
    errors.phone = 'Invalid phone format (Vietnamese)'
  }

  // Department validation (optional)
  if (data.department && data.department.length > 30) {
    errors.department = 'Department must be less than 30 characters'
  }

  // Position validation (optional)
  if (data.position && data.position.length > 30) {
    errors.position = 'Position must be less than 30 characters'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

// Image validation
export const validateImages = (images) => {
  const errors = []

  if (!images || images.length === 0) {
    errors.push('At least 3 images are required')
    return { isValid: false, errors }
  }

  if (images.length < 3) {
    errors.push('Minimum 3 images required for registration')
  }

  if (images.length > 7) {
    errors.push('Maximum 7 images allowed')
  }

  // Check image file types
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png']
  images.forEach((image, index) => {
    if (image instanceof File) {
      if (!validTypes.includes(image.type)) {
        errors.push(`Image ${index + 1}: Invalid file type (only JPG, PNG allowed)`)
      }
      if (image.size > 5 * 1024 * 1024) { // 5MB limit
        errors.push(`Image ${index + 1}: File too large (max 5MB)`)
      }
    }
  })

  return {
    isValid: errors.length === 0,
    errors
  }
}

// Settings validation
export const validateSettings = (settings) => {
  const errors = {}

  // Confidence threshold
  if (settings.confidenceThreshold !== undefined) {
    const threshold = parseFloat(settings.confidenceThreshold)
    if (isNaN(threshold) || threshold < 0.1 || threshold > 1.0) {
      errors.confidenceThreshold = 'Confidence threshold must be between 0.1 and 1.0'
    }
  }

  // Camera resolution
  if (settings.cameraWidth && (settings.cameraWidth < 320 || settings.cameraWidth > 1920)) {
    errors.cameraWidth = 'Camera width must be between 320 and 1920'
  }

  if (settings.cameraHeight && (settings.cameraHeight < 240 || settings.cameraHeight > 1080)) {
    errors.cameraHeight = 'Camera height must be between 240 and 1080'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}