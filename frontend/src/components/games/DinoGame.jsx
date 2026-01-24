import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'

/**
 * T-Rex Runner Game - Face Gesture Control
 * 
 * Controls:
 * - Open Mouth → Jump
 * - Head Tilt Down → Duck
 * - Blink → Start/Restart
 */
function DinoGame({ onGestureDetected, landmarkData, emotionData }) {
  const canvasRef = useRef(null)
  const gameLoopRef = useRef(null)
  const [gameState, setGameState] = useState('idle') // idle, playing, gameover
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [currentGesture, setCurrentGesture] = useState(null)
  const [currentMAR, setCurrentMAR] = useState(0) // Track MAR for display
  const [marThreshold, setMarThreshold] = useState(0.5) // Adjustable threshold (lowered from 0.7)
  const [currentPitch, setCurrentPitch] = useState(0) // Track pitch for display
  const [pitchThreshold, setPitchThreshold] = useState(17) // Adjustable threshold for head tilt (lowered from 20)
  
  // Blink detection state
  const blinkStateRef = useRef({
    earHistory: [],
    blinkCount: 0,
    lastBlinkTime: 0,
    EAR_THRESHOLD: 0.21
  })
  
  // Game objects
  const gameRef = useRef({
    dino: {
      x: 50,
      y: 150,
      width: 40,
      height: 40,
      velocityY: 0,
      isJumping: false,
      isDucking: false
    },
    obstacles: [],
    ground: 200,
    gravity: 0.6,
    jumpForce: -12,
    speed: 3, // Slower speed (was 5)
    score: 0,
    frameCount: 0
  })
  
  // Initialize game
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    canvas.width = 800
    canvas.height = 250
    
    // Load high score from localStorage
    const savedHighScore = localStorage.getItem('dinoHighScore')
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore))
    }
    
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current)
      }
    }
  }, [])
  
  // Gesture detection
  useEffect(() => {
    if (!landmarkData) return
    
    const game = gameRef.current
    const { landmarks, metrics } = landmarkData
    
    // Detect blink (for start/restart)
    if (landmarks?.left_eye && landmarks?.right_eye) {
      const blinkDetected = detectBlink(landmarks.left_eye, landmarks.right_eye)
      
      if (blinkDetected && (gameState === 'idle' || gameState === 'gameover')) {
        console.log('👁️ Blink detected - Starting game!')
        startGame()
        setCurrentGesture('blink')
        setTimeout(() => setCurrentGesture(null), 1000)
        return // Don't process other gestures when starting
      }
    }
    
    // Only process game gestures when playing
    if (gameState !== 'playing') return
    
    // Detect mouth open (Jump)
    if (landmarks?.mouth) {
      const mar = calculateMAR(landmarks.mouth)
      setCurrentMAR(mar) // Update MAR display
      console.log('👄 MAR:', mar.toFixed(3), 'Threshold:', marThreshold)
      
      // Use adjustable threshold
      if (mar > marThreshold && !game.dino.isJumping && !game.dino.isDucking) {
        console.log('⬆️ JUMP! MAR:', mar.toFixed(3))
        jump()
        setCurrentGesture('jump')
        setTimeout(() => setCurrentGesture(null), 1000)
      }
    }
    
    // Detect head tilt (Duck)
    // Pitch > threshold = Cúi đầu xuống → Duck
    // Pitch < threshold-2 = Đầu thẳng → Stand up
    if (metrics?.face_orientation) {
      const pitch = metrics.face_orientation.pitch || 0
      setCurrentPitch(pitch) // Update pitch display
      
      // Pitch > threshold = Cúi đầu xuống → Duck
      if (pitch > pitchThreshold && !game.dino.isJumping) {
        console.log('⬇️ HEAD DOWN (Duck)! Pitch:', pitch.toFixed(1), 'Threshold:', pitchThreshold)
        duck()
        setCurrentGesture('duck')
        setTimeout(() => setCurrentGesture(null), 1000)
      } 
      // Pitch < threshold-2 = Đầu thẳng → Stand up (hysteresis)
      else if (pitch < pitchThreshold - 2) {
        standUp()
      }
    }
    
  }, [landmarkData, emotionData, gameState])
  
  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') return
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const game = gameRef.current
    
    const gameLoop = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Update
      updateDino(game)
      updateObstacles(game)
      checkCollisions(game)
      
      // Draw
      drawGround(ctx, canvas.width, game.ground)
      drawDino(ctx, game.dino, game.ground)
      drawObstacles(ctx, game.obstacles, game.ground)
      drawScore(ctx, game.score)
      
      // Update score
      game.score += 0.1
      setScore(Math.floor(game.score))
      
      // Increase difficulty (slower progression)
      if (game.frameCount % 1000 === 0) {
        game.speed += 0.3 // Slower speed increase (was 0.5)
      }
      
      game.frameCount++
      gameLoopRef.current = requestAnimationFrame(gameLoop)
    }
    
    gameLoop()
    
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current)
      }
    }
  }, [gameState])
  
  // Calculate Eye Aspect Ratio (EAR)
  const calculateEAR = (eyeLandmarks) => {
    if (!eyeLandmarks || eyeLandmarks.length < 6) return 0.3
    
    // Vertical distances
    const A = Math.sqrt(
      Math.pow(eyeLandmarks[1].x - eyeLandmarks[5].x, 2) +
      Math.pow(eyeLandmarks[1].y - eyeLandmarks[5].y, 2)
    )
    
    const B = Math.sqrt(
      Math.pow(eyeLandmarks[2].x - eyeLandmarks[4].x, 2) +
      Math.pow(eyeLandmarks[2].y - eyeLandmarks[4].y, 2)
    )
    
    // Horizontal distance
    const C = Math.sqrt(
      Math.pow(eyeLandmarks[0].x - eyeLandmarks[3].x, 2) +
      Math.pow(eyeLandmarks[0].y - eyeLandmarks[3].y, 2)
    )
    
    return (A + B) / (2.0 * C + 1e-6)
  }
  
  // Detect blink
  const detectBlink = (leftEye, rightEye) => {
    const blinkState = blinkStateRef.current
    const currentTime = Date.now()
    
    // Calculate EAR for both eyes
    const leftEAR = calculateEAR(leftEye)
    const rightEAR = calculateEAR(rightEye)
    const avgEAR = (leftEAR + rightEAR) / 2.0
    
    // Add to history (keep last 5 frames)
    blinkState.earHistory.push(avgEAR)
    if (blinkState.earHistory.length > 5) {
      blinkState.earHistory.shift()
    }
    
    // Detect blink (transition from open to closed)
    if (blinkState.earHistory.length >= 2) {
      const prevEAR = blinkState.earHistory[blinkState.earHistory.length - 2]
      
      // Eye was open, now closed
      if (prevEAR >= blinkState.EAR_THRESHOLD && avgEAR < blinkState.EAR_THRESHOLD) {
        // Cooldown check (prevent multiple detections)
        if (currentTime - blinkState.lastBlinkTime > 300) {
          blinkState.blinkCount++
          blinkState.lastBlinkTime = currentTime
          
          console.log(`Blink detected! Count: ${blinkState.blinkCount}`)
          
          // Double blink detected
          if (blinkState.blinkCount >= 2) {
            blinkState.blinkCount = 0
            return true
          }
        }
      }
    }
    
    // Reset blink counter after 2 seconds of no blinks
    if (currentTime - blinkState.lastBlinkTime > 2000) {
      blinkState.blinkCount = 0
    }
    
    return false
  }
  
  // Calculate Mouth Aspect Ratio
  const calculateMAR = (mouthLandmarks) => {
    if (!mouthLandmarks || mouthLandmarks.length < 20) return 0
    
    // MediaPipe mouth landmarks (20 points outer contour)
    // After analyzing the data, the correct indices are:
    // Top lip: index 5 (highest y when mouth closed)
    // Bottom lip: index 11 (lowest y when mouth closed)
    // Left corner: index 0
    // Right corner: index 10
    
    // Find top and bottom by comparing y values
    let topIndex = 0
    let bottomIndex = 0
    let minY = mouthLandmarks[0].y
    let maxY = mouthLandmarks[0].y
    
    for (let i = 0; i < mouthLandmarks.length; i++) {
      if (mouthLandmarks[i].y < minY) {
        minY = mouthLandmarks[i].y
        topIndex = i
      }
      if (mouthLandmarks[i].y > maxY) {
        maxY = mouthLandmarks[i].y
        bottomIndex = i
      }
    }
    
    const top = mouthLandmarks[topIndex]
    const bottom = mouthLandmarks[bottomIndex]
    const left = mouthLandmarks[0]
    const right = mouthLandmarks[10]
    
    // Vertical distance (mouth height)
    const vertical = Math.abs(bottom.y - top.y)
    
    // Horizontal distance (mouth width)
    const horizontal = Math.sqrt(
      Math.pow(right.x - left.x, 2) +
      Math.pow(right.y - left.y, 2)
    )
    
    const mar = vertical / (horizontal + 1e-6)
    
    console.log('🔍 MAR Debug:', {
      topIndex,
      bottomIndex,
      topY: top.y,
      bottomY: bottom.y,
      vertical: vertical.toFixed(2),
      horizontal: horizontal.toFixed(2),
      mar: mar.toFixed(3)
    })
    
    return mar
  }
  
  // Game actions
  const jump = () => {
    const game = gameRef.current
    if (!game.dino.isJumping && !game.dino.isDucking) {
      game.dino.velocityY = game.jumpForce
      game.dino.isJumping = true
    }
  }
  
  const duck = () => {
    const game = gameRef.current
    if (!game.dino.isJumping) {
      game.dino.isDucking = true
      game.dino.height = 25
    }
  }
  
  const standUp = () => {
    const game = gameRef.current
    game.dino.isDucking = false
    game.dino.height = 40
  }
  
  // Update functions
  const updateDino = (game) => {
    const dino = game.dino
    
    // Apply gravity
    dino.velocityY += game.gravity
    dino.y += dino.velocityY
    
    // Ground collision
    if (dino.y >= game.ground - dino.height) {
      dino.y = game.ground - dino.height
      dino.velocityY = 0
      dino.isJumping = false
    }
  }
  
  const updateObstacles = (game) => {
    // Spawn obstacles (slower rate - every 150 frames instead of 100)
    if (game.frameCount % 150 === 0) {
      const type = Math.random() > 0.5 ? 'cactus' : 'bird'
      game.obstacles.push({
        x: 800,
        y: type === 'cactus' ? game.ground - 30 : game.ground - 60,
        width: 20,
        height: 30,
        type
      })
    }
    
    // Move obstacles
    game.obstacles.forEach(obstacle => {
      obstacle.x -= game.speed
    })
    
    // Remove off-screen obstacles
    game.obstacles = game.obstacles.filter(obstacle => obstacle.x > -50)
  }
  
  const checkCollisions = (game) => {
    const dino = game.dino
    
    for (let obstacle of game.obstacles) {
      if (
        dino.x < obstacle.x + obstacle.width &&
        dino.x + dino.width > obstacle.x &&
        dino.y < obstacle.y + obstacle.height &&
        dino.y + dino.height > obstacle.y
      ) {
        gameOver()
        break
      }
    }
  }
  
  // Draw functions
  const drawGround = (ctx, width, ground) => {
    ctx.strokeStyle = '#535353'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, ground)
    ctx.lineTo(width, ground)
    ctx.stroke()
  }
  
  const drawDino = (ctx, dino, ground) => {
    ctx.fillStyle = '#535353'
    
    if (dino.isDucking) {
      // Ducking dino (rectangle)
      ctx.fillRect(dino.x, dino.y, dino.width, dino.height)
    } else {
      // Standing dino (T-Rex shape)
      // Body
      ctx.fillRect(dino.x, dino.y, dino.width, dino.height)
      // Head
      ctx.fillRect(dino.x + 25, dino.y - 10, 15, 15)
      // Legs
      if (Math.floor(Date.now() / 100) % 2 === 0) {
        ctx.fillRect(dino.x + 5, dino.y + dino.height, 8, 10)
        ctx.fillRect(dino.x + 25, dino.y + dino.height, 8, 10)
      } else {
        ctx.fillRect(dino.x + 10, dino.y + dino.height, 8, 10)
        ctx.fillRect(dino.x + 20, dino.y + dino.height, 8, 10)
      }
    }
  }
  
  const drawObstacles = (ctx, obstacles, ground) => {
    ctx.fillStyle = '#535353'
    
    obstacles.forEach(obstacle => {
      if (obstacle.type === 'cactus') {
        // Cactus
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
        ctx.fillRect(obstacle.x - 5, obstacle.y + 10, 10, 5)
        ctx.fillRect(obstacle.x + 15, obstacle.y + 10, 10, 5)
      } else {
        // Bird (pterodactyl)
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, 10)
        ctx.fillRect(obstacle.x - 10, obstacle.y + 5, 40, 5)
      }
    })
  }
  
  const drawScore = (ctx, score) => {
    ctx.fillStyle = '#535353'
    ctx.font = '20px monospace'
    ctx.textAlign = 'right'
    ctx.fillText(`Score: ${Math.floor(score)}`, 780, 30)
  }
  
  // Game state management
  const startGame = () => {
    const game = gameRef.current
    game.dino.y = game.ground - game.dino.height
    game.dino.velocityY = 0
    game.dino.isJumping = false
    game.dino.isDucking = false
    game.obstacles = []
    game.speed = 3 // Start slower
    game.score = 0
    game.frameCount = 0
    
    setScore(0)
    setGameState('playing')
  }
  
  const gameOver = () => {
    setGameState('gameover')
    
    const finalScore = Math.floor(gameRef.current.score)
    if (finalScore > highScore) {
      setHighScore(finalScore)
      localStorage.setItem('dinoHighScore', finalScore.toString())
    }
    
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current)
    }
  }
  
  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold text-white">
            🦖 Dino Runner - Face Control
          </h2>
          <div className="text-green-400 text-sm mt-1 font-bold">
            🎮 EASY MODE - Slow speed, less obstacles
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-400">High Score</div>
          <div className="text-2xl font-bold text-yellow-400">{highScore}</div>
        </div>
      </div>
      
      {/* Game Canvas */}
      <div className="relative bg-white rounded-lg overflow-hidden mb-4">
        <canvas
          ref={canvasRef}
          className="w-full"
          style={{ imageRendering: 'pixelated' }}
        />
        
        {/* Overlay messages */}
        {gameState === 'idle' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="text-center text-white">
              <div className="text-3xl font-bold mb-4">Ready to Play?</div>
              <div className="text-lg mb-6">
                😮 Open Mouth to Jump<br />
                🙇 Tilt Head Down to Duck<br />
                <span className="text-yellow-400 font-bold">👁️ Blink 2x to Start!</span>
              </div>
              <button
                onClick={startGame}
                className="px-6 py-3 bg-green-600 rounded-lg font-bold hover:bg-green-700"
              >
                <Play className="inline mr-2" size={20} />
                Start Game (Manual)
              </button>
            </div>
          </div>
        )}
        
        {gameState === 'gameover' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="text-center text-white">
              <div className="text-4xl font-bold mb-2">Game Over!</div>
              <div className="text-2xl mb-4">Score: {score}</div>
              {score === highScore && score > 0 && (
                <div className="text-yellow-400 text-xl mb-4">🏆 New High Score!</div>
              )}
              <div className="text-lg mb-4 text-yellow-400">
                👁️ Blink 2x to restart!
              </div>
              <button
                onClick={startGame}
                className="px-6 py-3 bg-blue-600 rounded-lg font-bold hover:bg-blue-700"
              >
                <RotateCcw className="inline mr-2" size={20} />
                Play Again (Manual)
              </button>
            </div>
          </div>
        )}
        
        {/* Current gesture indicator */}
        {currentGesture && (
          <div className="absolute top-4 left-4 bg-green-500 text-white px-4 py-2 rounded-lg font-bold animate-pulse">
            {currentGesture === 'jump' && '⬆️ JUMP!'}
            {currentGesture === 'duck' && '⬇️ DUCK!'}
            {currentGesture === 'blink' && '👁️ STARTING...'}
          </div>
        )}
      </div>
      
      {/* Controls Guide */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-gray-700 rounded-lg p-4 text-center">
          <div className="text-3xl mb-2">😮</div>
          <div className="text-white font-bold">Open Mouth</div>
          <div className="text-gray-400 text-sm">Jump over cactus</div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-4 text-center">
          <div className="text-3xl mb-2">🙇</div>
          <div className="text-white font-bold">Tilt Head Down</div>
          <div className="text-gray-400 text-sm">Duck under birds</div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-4 text-center">
          <div className="text-3xl mb-2">👁️</div>
          <div className="text-white font-bold">Blink</div>
          <div className="text-gray-400 text-sm">Start/Restart</div>
        </div>
      </div>
      
      {/* Manual controls (for testing) */}
      <div className="bg-gray-700 rounded-lg p-4">
        <div className="text-gray-400 text-sm mb-2">Manual Controls (Testing):</div>
        <div className="flex gap-2">
          <button
            onClick={startGame}
            disabled={gameState === 'playing'}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            Start
          </button>
          <button
            onClick={jump}
            disabled={gameState !== 'playing'}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            Jump (Space)
          </button>
          <button
            onClick={duck}
            disabled={gameState !== 'playing'}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            Duck (Down)
          </button>
        </div>
      </div>
      
      {/* Stats */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="bg-gray-700 rounded p-3">
          <div className="text-gray-400 text-sm">Current Score</div>
          <div className="text-2xl font-bold text-white">{score}</div>
        </div>
        <div className="bg-gray-700 rounded p-3">
          <div className="text-gray-400 text-sm">Game State</div>
          <div className="text-2xl font-bold text-white capitalize">{gameState}</div>
        </div>
        <div className="bg-gray-700 rounded p-3">
          <div className="text-gray-400 text-sm">Last Gesture</div>
          <div className="text-lg font-bold text-green-400">
            {currentGesture || 'None'}
          </div>
        </div>
      </div>
      
      {/* MAR Indicator */}
      <div className="mt-4 bg-gray-700 rounded p-4">
        <div className="flex justify-between items-center mb-2">
          <div className="text-gray-400 text-sm">Mouth Opening (MAR)</div>
          <div className="text-white font-mono text-lg">{currentMAR.toFixed(3)}</div>
        </div>
        <div className="relative h-8 bg-gray-800 rounded-full overflow-hidden">
          {/* Progress bar */}
          <div 
            className={`h-full transition-all duration-100 ${
              currentMAR > marThreshold ? 'bg-green-500' : 'bg-blue-500'
            }`}
            style={{ width: `${Math.min(currentMAR * 100, 100)}%` }}
          />
          {/* Threshold line */}
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-red-500"
            style={{ left: `${marThreshold * 100}%` }}
          >
            <div className="absolute -top-6 -left-8 text-xs text-red-400 whitespace-nowrap">
              Threshold: {marThreshold.toFixed(2)}
            </div>
          </div>
        </div>
        <div className="mt-2 text-xs text-gray-400 text-center">
          {currentMAR > marThreshold ? '✅ Mouth open enough - Will jump!' : '⚠️ Open mouth wider to jump'}
        </div>
        
        {/* Threshold adjuster */}
        <div className="mt-3 pt-3 border-t border-gray-600">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-gray-400">Adjust Sensitivity:</label>
            <span className="text-xs text-white font-mono">{marThreshold.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.3"
            max="1.0"
            step="0.05"
            value={marThreshold}
            onChange={(e) => setMarThreshold(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Very Easy (0.3)</span>
            <span>Hard (1.0)</span>
          </div>
        </div>
        
        {/* Debug info */}
        {landmarkData?.landmarks?.mouth && (
          <div className="mt-3 pt-3 border-t border-gray-600">
            <div className="text-xs text-gray-400 mb-1">Debug Info:</div>
            <div className="text-xs text-gray-300 font-mono">
              Mouth landmarks: {landmarkData.landmarks.mouth.length} points
            </div>
          </div>
        )}
      </div>
      
      {/* Pitch Indicator */}
      <div className="mt-4 bg-gray-700 rounded p-4">
        <div className="flex justify-between items-center mb-2">
          <div className="text-gray-400 text-sm">Head Tilt (Pitch)</div>
          <div className="text-white font-mono text-lg">{currentPitch.toFixed(1)}°</div>
        </div>
        <div className="relative h-8 bg-gray-800 rounded-full overflow-hidden">
          {/* Progress bar */}
          <div 
            className={`h-full transition-all duration-100 ${
              currentPitch > pitchThreshold ? 'bg-purple-500' : 'bg-blue-500'
            }`}
            style={{ width: `${Math.min(Math.max(currentPitch / 40 * 100, 0), 100)}%` }}
          />
          {/* Threshold line */}
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-red-500"
            style={{ left: `${pitchThreshold / 40 * 100}%` }}
          >
            <div className="absolute -top-6 -left-8 text-xs text-red-400 whitespace-nowrap">
              Threshold: {pitchThreshold}°
            </div>
          </div>
        </div>
        <div className="mt-2 text-xs text-gray-400 text-center">
          {currentPitch > pitchThreshold ? '✅ Head tilted - Ducking!' : '⚠️ Tilt head down to duck'}
        </div>
        
        {/* Threshold adjuster */}
        <div className="mt-3 pt-3 border-t border-gray-600">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-gray-400">Adjust Sensitivity:</label>
            <span className="text-xs text-white font-mono">{pitchThreshold}°</span>
          </div>
          <input
            type="range"
            min="10"
            max="30"
            step="1"
            value={pitchThreshold}
            onChange={(e) => setPitchThreshold(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Very Easy (10°)</span>
            <span>Hard (30°)</span>
          </div>
        </div>
      </div>
      
      {/* Debug Info */}
      <div className="mt-4 bg-gray-700 rounded p-4">
        <div className="text-gray-400 text-sm mb-2">🎮 Game Instructions:</div>
        <div className="text-white text-sm space-y-1">
          <div>1. Bật "Show (ON)" để enable landmarks</div>
          <div>2. 👁️ Nhấp nháy 2 lần → Start game</div>
          <div>3. 😮 <strong>Mở miệng TO</strong> (MAR &gt; {marThreshold.toFixed(2)}) → Nhảy qua cactus</div>
          <div>4. 🙇 <strong>Cúi đầu xuống</strong> (Pitch &gt; {pitchThreshold}°) → Cúi tránh bird</div>
          <div>5. Tránh chướng ngại vật để tăng điểm!</div>
          <div className="text-green-400 mt-2">💡 Easy mode: Tốc độ chậm, ít chướng ngại vật hơn</div>
        </div>
      </div>
    </div>
  )
}

export default DinoGame
