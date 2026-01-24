/**
 * Base API service configuration
 */

import { API_CONFIG } from '../utils/constants.js'

class APIService {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL
    this.timeout = API_CONFIG.TIMEOUT
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    
    const config = {
      timeout: this.timeout,
      ...options
    }

    // Only add default headers if not FormData
    if (!options.isFormData) {
      config.headers = {
        ...API_CONFIG.HEADERS,
        ...options.headers
      }
    } else {
      config.headers = options.headers || {}
    }

    try {
      console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`)
      
      const response = await fetch(url, config)
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      console.log(`✅ API Response:`, data)
      
      return data
    } catch (error) {
      console.error(`❌ API Error: ${error.message}`)
      throw error
    }
  }

  // GET request
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString()
    const url = queryString ? `${endpoint}?${queryString}` : endpoint
    
    return this.request(url, {
      method: 'GET'
    })
  }

  // POST request with JSON
  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
  }

  // POST request with FormData
  async postFormData(endpoint, formData) {
    return this.request(endpoint, {
      method: 'POST',
      body: formData,
      isFormData: true
    })
  }

  // PUT request
  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE'
    })
  }

  // Check service status
  async checkStatus() {
    try {
      const response = await this.get('/status')
      return {
        online: true,
        data: response
      }
    } catch (error) {
      return {
        online: false,
        error: error.message
      }
    }
  }
}

// Create singleton instance
const apiService = new APIService()

export default apiService