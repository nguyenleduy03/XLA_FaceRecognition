/**
 * Liveness Detection Service
 * 
 * Handles active liveness detection using landmarks and face movements
 */

import api from './api'

class LivenessService {
  constructor() {
    this.challenges = [
      {
        id: 'blink',
        instruction: 'Nhấp nháy 2 lần',
        type: 'blink',
        target: 2,
        timeout: 5000 // 5 seconds
      },
      {
        id: 'head_left',
        instruction: 'Quay đầu sang trái',
        type: 'head_movement',
        target: 'left',
        timeout: 3000
      },
      {
        id: 'head_right',
        instruction: 'Quay đầu sang phải',
        type: 'head_movement',
        target: 'right',
        timeout: 3000
      },
      {
        id: 'smile',
        instruction: 'Hãy cười 😊',
        type: 'smile',
        target: true,
        timeout: 3000
      }
    ]
    
    this.currentChallengeIndex = 0
    this.challengeResults = []
    this.isActive = false
  }
  
  /**
   * Start liveness detection session
   */
  async start() {
    this.currentChallengeIndex = 0
    this.challengeResults = []
    this.isActive = true
    
    // Reset backend state
    await api.resetLiveness()
    
    return this.getCurrentChallenge()
  }
  
  /**
   * Get current challenge
   */
  getCurrentChallenge() {
    if (this.currentChallengeIndex >= this.challenges.length) {
      return null
    }
    return this.challenges[this.currentChallengeIndex]
  }
  
  /**
   * Check liveness for current frame
   * 
   * @param {Object} landmarkData - Landmarks from landmark service
   * @param {Object} emotionData - Emotion scores (optional)
   * @returns {Object} Liveness check result
   */
  async checkFrame(landmarkData, emotionData = null) {
    if (!this.isActive) {
      return { active: false }
    }
    
    const currentChallenge = this.getCurrentChallenge()
    if (!currentChallenge) {
      return { completed: true, results: this.challengeResults }
    }
    
    try {
      // Send landmarks to liveness endpoint
      const response = await api.checkLiveness({
        landmarks: landmarkData.landmarks,
        metrics: landmarkData.metrics,
        emotion: emotionData
      })
      
      // Check if current challenge is passed
      const challengePassed = this.evaluateChallenge(
        currentChallenge,
        response.liveness_checks
      )
      
      return {
        active: true,
        challenge: currentChallenge,
        checks: response.liveness_checks,
        passed: challengePassed,
        progress: {
          current: this.currentChallengeIndex + 1,
          total: this.challenges.length
        }
      }
      
    } catch (error) {
      console.error('Liveness check error:', error)
      return { error: error.message }
    }
  }
  
  /**
   * Evaluate if current challenge is passed
   */
  evaluateChallenge(challenge, checks) {
    switch (challenge.type) {
      case 'blink':
        return checks.blink?.blink_count >= challenge.target
      
      case 'head_movement':
        return checks.head_movement?.direction === challenge.target
      
      case 'smile':
        return checks.smile?.is_smiling === true
      
      default:
        return false
    }
  }
  
  /**
   * Move to next challenge
   */
  nextChallenge(passed) {
    this.challengeResults.push({
      challenge: this.challenges[this.currentChallengeIndex],
      passed,
      timestamp: Date.now()
    })
    
    this.currentChallengeIndex++
    
    if (this.currentChallengeIndex >= this.challenges.length) {
      this.isActive = false
      return { completed: true, results: this.challengeResults }
    }
    
    return { completed: false, next: this.getCurrentChallenge() }
  }
  
  /**
   * Stop liveness detection
   */
  stop() {
    this.isActive = false
    return {
      completed: this.currentChallengeIndex >= this.challenges.length,
      results: this.challengeResults
    }
  }
  
  /**
   * Get overall result
   */
  getResult() {
    const totalChallenges = this.challengeResults.length
    const passedChallenges = this.challengeResults.filter(r => r.passed).length
    
    return {
      passed: passedChallenges >= Math.ceil(totalChallenges * 0.7), // 70% pass rate
      score: totalChallenges > 0 ? (passedChallenges / totalChallenges) * 100 : 0,
      details: this.challengeResults
    }
  }
}

export default new LivenessService()
