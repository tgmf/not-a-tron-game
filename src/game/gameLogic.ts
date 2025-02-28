import * as THREE from 'three'
import { useGameStore } from '../stores/gameStore'
import { useEventStore, GameEvent } from '../stores/eventStore'
import { checkCollision, checkProximity, CollisionType } from './collision'
import { updateCameraPosition, updateOrbitingCamera } from './camera'
import { updateSpeedLines } from './effects'
import { updateScoreIndicator, updateScoreIndicatorPosition } from './ui'

// Game constants
const accelerationRate = 0.005

// Handle keyboard input
export const handleKeyDown = (
  event: KeyboardEvent,
  player: any,
  sceneObjects: any
) => {
  const gameStore = useGameStore()
  const eventStore = useEventStore()

  switch (event.code) {
    case 'Space':
      // Toggle movement
      gameStore.toggleMovement()
      eventStore.emit(
        gameStore.isMoving ? GameEvent.PLAYER_MOVE : GameEvent.PLAYER_MOVE,
        { isMoving: gameStore.isMoving }
      )
      break

    case 'ArrowLeft':
    case 'ArrowRight':
      if (gameStore.isMoving) {
        // Calculate rotation angle
        const rotationAngle = event.code === 'ArrowLeft' ? Math.PI / 2 : -Math.PI / 2

        // Rotate player
        player.rotate(rotationAngle)

        // Reduce speed after turning
        const newSpeed = Math.max(gameStore.currentSpeed * (2 / 3), gameStore.baseSpeed)
        gameStore.setSpeed(newSpeed)

        // Reset trail segment
        createNewTrailSegment(player, sceneObjects.value.scene)

        // Emit turn event
        eventStore.emit(GameEvent.PLAYER_TURN, { angle: rotationAngle })
      }
      break
  }
}

// Update player position and game state
export const updateGame = (
  player: any,
  sceneObjects: any
) => {
  const gameStore = useGameStore()
  const eventStore = useEventStore()

  if (!gameStore.isPlaying || !gameStore.isMoving) {
    return
  }

  // Check proximity to walls or trails for speed boost
  const isNearWallOrTrail = checkProximity(
    player.object,
    sceneObjects.value.walls || [],
    sceneObjects.value.trailSegments || []
  )

  // Update acceleration and speed
  if (isNearWallOrTrail) {
    gameStore.setAccelerating(true)
    const newSpeed = Math.min(
      gameStore.currentSpeed + accelerationRate,
      gameStore.maxSpeed
    )
    gameStore.setSpeed(newSpeed)
  } else {
    gameStore.setAccelerating(false)
    const newSpeed = Math.max(
      gameStore.currentSpeed - accelerationRate / 5,
      gameStore.baseSpeed
    )
    gameStore.setSpeed(newSpeed)
  }

  // Update player position
  player.updatePosition(gameStore.currentSpeed)

  // Check for collisions
  const collisionResult = checkCollision(
    player.object,
    sceneObjects.value.walls || [],
    sceneObjects.value.trailSegments || [],
    sceneObjects.value.opponentTrailSegments || []
  )

  if (collisionResult.collided) {
    // Emit collision event
    eventStore.emit(GameEvent.PLAYER_COLLISION, collisionResult)
    endGame(gameStore.currentScore)
    return
  }

  // Update trail
  updateTrail(player, sceneObjects)

  // Update visual effects
  updateSpeedLines(
    sceneObjects.value.speedLines,
    player.object,
    gameStore.playerDirection,
    gameStore.isAccelerating,
    gameStore.currentSpeed,
    gameStore.baseSpeed,
    gameStore.maxSpeed
  )

  // Update camera based on movement state
  updateCameraPosition(
    sceneObjects.value.camera,
    player.object,
    gameStore.isMoving
  )

  // Update score indicator
  updateScoreIndicatorPosition(
    player.object,
    sceneObjects.value.scoreIndicator
  )

  // Increment score based on current speed
  gameStore.incrementScore(gameStore.currentSpeed * 10)

  // Update score display
  updateScoreIndicator(gameStore.currentScore, sceneObjects.value.scoreIndicator)
}

// Create a new trail segment when changing direction
const createNewTrailSegment = (player: any, scene: THREE.Scene) => {
  const gameStore = useGameStore()

  // Store the current position as a new trail point
  gameStore.addTrailPosition({
    x: player.object.position.x,
    y: player.object.position.y,
    z: player.object.position.z
  })

  // Additional trail creation logic will go here
  // This will be implemented in the Trail system
}

// Update the trail behind the player
const updateTrail = (player: any, sceneObjects: any) => {
  // Trail update logic will be implemented here
  // This depends on the trail visualization system
}

// End the game
export const endGame = (finalScore: number) => {
  const gameStore = useGameStore()
  const eventStore = useEventStore()

  // Update game state
  gameStore.endGame()

  // Emit game end event
  eventStore.emit(GameEvent.GAME_END, { score: finalScore })

  // Show game over message
  alert(`Game Over! Your score: ${Math.floor(finalScore)}!`)
}

// Reset the game state for a new game
export const resetGame = (player: any, sceneObjects: any) => {
  const gameStore = useGameStore()

  // Reset player position
  player.resetPosition()

  // Clear trails
  sceneObjects.value.trailSegments = []

  // Reset game state
  gameStore.resetGame()

  // Reset camera
  updateCameraPosition(
    sceneObjects.value.camera,
    player.object,
    false,
    true
  )
}