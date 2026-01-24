import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'

/**
 * Face Pong Game
 * 
 * Control the paddle using head tilt (yaw angle)
 * - Tilt head left → Paddle moves left
 * - Tilt head right → Paddle moves right
 * 
 * Goal: Don't let the ball fall!
 */
function FacePong({ faceOrientation, isActive }) {
  const canvasRef = useRef(null)
  const [gameState, setGameState] = useState('idle') // idle, playing, paused, gameover
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  
  // Game objects
  const gameRef = useRef({
    paddle: { x: 250, y: 550, width: 100, height: 10, speed: 15 },
    ball: { x: 300, y: 300, radius: 8, dx: 3, dy: 3 },
    canvas: { width: 600, height: 600 }
  })
  
  // Start game
  const startGame = () => {
    setGameState('playing')
    setScore(0)
    resetBall()
  }
  
  // Pause/Resume
  const togglePause = () => {
    setGameState(prev => prev === 'playing' ? 'paused' : 'playing')
  }
  
  // Reset ball
  const resetBall = () => {
    const game = gameRef.current
    game.ball.x = game.canvas.width / 2
    game.ball.y = game.canvas.height / 2
    game.ball.dx = (Math.random() > 0.5 ? 1 : -1) * 3
    game.ball.dy = 3
  }
  
  // Update paddle position based on head tilt
  useEffect(() => {
    if (!faceOrientation || gameState !== 'playing') return
    
    const game = gameRef.current
    const yaw = faceOrientation.yaw || 0
    
    // Map yaw (-30 to +30) to paddle position (0 to canvas.width)
    // Yaw < 0 → Left, Yaw > 0 → Right
    const normalizedYaw = Math.max(-30, Math.min(30, yaw)) // Clamp to -30, +30
    const paddleX = (normalizedYaw + 30) / 60 * (game.canvas.width - game.paddle.width)
    
    game.paddle.x = paddleX
  }, [faceOrientation, gameState])
  
  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') return
    
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    const game = gameRef.current
    
    let animationId
    
    const gameLoop = () => {
      // Clear canvas
      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, 0, game.canvas.width, game.canvas.height)
      
      // Draw paddle
      ctx.fillStyle = '#00ff88'
      ctx.fillRect(game.paddle.x, game.paddle.y, game.paddle.width, game.paddle.height)
      
      // Draw ball
      ctx.fillStyle = '#ff0055'
      ctx.beginPath()
      ctx.arc(game.ball.x, game.ball.y, game.ball.radius, 0, Math.PI * 2)
      ctx.fill()
      
      // Draw score
      ctx.fillStyle = '#ffffff'
      ctx.font = '24px Arial'
      ctx.fillText(`Score: ${score}`, 20, 40)
      ctx.fillText(`High: ${highScore}`, 20, 70)
      
      // Draw center line
      ctx.strokeStyle = '#ffffff33'
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(game.canvas.width / 2, 0)
      ctx.lineTo(game.canvas.width / 2, game.canvas.height)
      ctx.stroke()
      ctx.setLineDash([])
      
      // Update ball position
      game.ball.x += game.ba