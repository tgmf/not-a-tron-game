// src/game/gameLogic.ts
import * as THREE from 'three'
import { useGameStore } from '../stores/gameStore'
import { usePlayerStore } from '../stores/playerStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useEventStore, GameEvent } from '../stores/eventStore'
import { checkCollision, checkProximity, CollisionType } from './collision'
import { updateCameraPosition } from './camera'
import { updateSpeedLines } from './effects'
import { updateScoreIndicator, updateScoreIndicatorPosition } from './ui'

// Handle keyboard input
export const handleKeyDown = (
  event: KeyboardEvent,
  player: any,
  sceneObjects: any
) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()
  const eventStore = useEventStore()

  switch (event.code) {
    case 'Space':
      // Toggle movement
      playerStore.setMoving(!playerStore.isMoving)
      eventStore.emit(
        playerStore.isMoving ? GameEvent.PLAYER_MOVE : GameEvent.PLAYER_MOVE,
        { isMoving: playerStore.isMoving }
      )
      break

    case 'ArrowLeft':
    case 'ArrowRight':
      if (playerStore.isMoving) {
        // Calculate rotation angle
        const rotationAngle = event.code === 'ArrowLeft' ? Math.PI / 2 : -Math.PI / 2

        // Rotate player
        player.rotate(rotationAngle)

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
  const playerStore = usePlayerStore()
  const settingsStore = useSettingsStore()
  const eventStore = useEventStore()

  if (!gameStore.isPlaying || !playerStore.isMoving) {
    return
  }

  // Check proximity to walls or trails for speed boost
  const isNearWallOrTrail = checkProximity(
    player.object,
    sceneObjects.walls || [],
    sceneObjects.trailSegments || []
  )

  // Get current speed settings
  const baseSpeed = settingsStore.baseSpeed
  const maxSpeed = settingsStore.maxSpeed
  const accelerationRate = settingsStore.accelerationRate

  // Update acceleration and speed
  if (isNearWallOrTrail) {
    const newSpeed = Math.min(
      playerStore.currentSpeed + accelerationRate,
      maxSpeed
    )
    // Update player speed
    playerStore.setSpeed(newSpeed)
  } else {
    const newSpeed = Math.max(
      playerStore.currentSpeed - accelerationRate / 5,
      baseSpeed
    )
    // Update player speed
    playerStore.setSpeed(newSpeed)
  }

  // Update player position
  player.updatePosition(playerStore.currentSpeed)

  // Check for collisions
  const collisionResult = checkCollision(
    player.object,
    sceneObjects.walls || [],
    sceneObjects.trailSegments || [],
    [] // Optional opponent trail segments
  )

  if (collisionResult.collided) {
    // Emit collision event
    eventStore.emit(GameEvent.PLAYER_COLLISION, collisionResult)
    endGame(gameStore.score)
    return
  }

  // Update trail (to be implemented)

  // Update visual effects
  if (sceneObjects.speedLines) {
    updateSpeedLines(
      sceneObjects.speedLines,
      player.object,
      playerStore.direction,
      isNearWallOrTrail, // isAccelerating
      playerStore.currentSpeed,
      baseSpeed,
      maxSpeed
    )
  }

  // Update camera based on movement state
  if (sceneObjects.camera) {
    updateCameraPosition(
      sceneObjects.camera,
      player.object,
      playerStore.isMoving
    )
  }

  // Update score indicator
  if (sceneObjects.scoreIndicator) {
    updateScoreIndicatorPosition(
      player.object,
      sceneObjects.scoreIndicator
    )
    updateScoreIndicator(gameStore.score, sceneObjects.scoreIndicator)
  }

  // Increment score based on current speed
  gameStore.incrementScore(playerStore.currentSpeed * 10)
}

// End the game
export const endGame = (finalScore: number) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()
  const eventStore = useEventStore()

  // Update game state
  gameStore.endGame()
  playerStore.setMoving(false)

  // Emit game end event
  eventStore.emit(GameEvent.GAME_END, { score: finalScore })
}

// Reset the game state for a new game
export const resetGame = (player: any, sceneObjects: any) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()

  // Reset player position
  player.resetPosition()

  // Reset game state
  gameStore.startGame()

  // Reset camera
  if (sceneObjects.camera) {
    updateCameraPosition(
      sceneObjects.camera,
      player.object,
      false,
      true
    )
  }
}