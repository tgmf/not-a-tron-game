// src/game/gameLogic.ts - Updated for fixed OOP trail system
import * as THREE from 'three'
import { useGameStore } from '../stores/gameStore'
import { usePlayerStore } from '../stores/playerStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useEventStore, GameEvent } from '../stores/eventStore'
import { checkCollision, checkProximity, CollisionType } from './collision'
import { updateCameraPosition, updateOrbitingCamera } from './camera'
import { updateSpeedLines } from './effects'
import { updateScoreIndicator, updateScoreIndicatorPosition } from './ui'
import { TrailManager } from './trail'

// Game time tracking for effects
let gameTime = 0

// Handle keyboard input
export const handleKeyDown = (
  event: KeyboardEvent,
  player: any,
  sceneObjects: any
) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()
  const eventStore = useEventStore()

  // Get trail manager from scene objects
  const trailManager = sceneObjects.trailManager as TrailManager

  switch (event.code) {
    case 'Space':
      // Toggle movement
      playerStore.setMoving(!playerStore.isMoving)

      // If starting to move, initialize trail
      if (playerStore.isMoving && gameStore.isPlaying) {
        trailManager.startTrail(
          player.object.position.clone(),
          playerStore.direction
        )
      }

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

        // Create a turn in the trail with new direction
        trailManager.createTurn(
          player.object.position.clone(),
          playerStore.direction
        )

        // Reduce speed when turning
        const currentSpeed = playerStore.currentSpeed
        const baseSpeed = useSettingsStore().baseSpeed
        playerStore.setSpeed(Math.max(currentSpeed * (2 / 3), baseSpeed))

        // Emit turn event
        eventStore.emit(GameEvent.PLAYER_TURN, { angle: rotationAngle })
      }
      break
  }
}

// Update player position and game state
export const updateGame = (
  player: any,
  sceneObjects: any,
  deltaTime: number = 1 / 60
) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()
  const settingsStore = useSettingsStore()
  const eventStore = useEventStore()

  // Get trail manager from scene objects
  const trailManager = sceneObjects.trailManager as TrailManager

  // Update game time
  gameStore.updateGameTime(deltaTime)
  gameTime += deltaTime

  // Always update camera, even when game is over
  if (sceneObjects.camera) {
    // Use orbiting camera when player is not moving OR when game is over
    if (!playerStore.isMoving || !gameStore.isPlaying) {
      updateOrbitingCamera(
        sceneObjects.camera,
        player.object,
        5, // orbit radius
        0.001 // orbit speed
      )
    } else {
      // Use following camera when player is moving and game is playing
      updateCameraPosition(
        sceneObjects.camera,
        player.object,
        playerStore.isMoving
      )
    }
  }

  // Update trail effects (animations)
  if (trailManager) {
    trailManager.updateEffects(gameTime)
  }

  // If not playing, don't update anything else beyond this point
  if (!gameStore.isPlaying) {
    return
  }

  // If not moving, don't update player position
  if (!playerStore.isMoving) {
    return
  }

  // Get trail meshes for collision detection
  const trailMeshes = trailManager ? trailManager.getTrailMeshes() : []

  // Check proximity to walls or trails for speed boost
  const isNearWallOrTrail = checkProximity(
    player.object,
    sceneObjects.walls || [],
    trailMeshes
  )

  // Get current speed settings
  const baseSpeed = settingsStore.baseSpeed
  const maxSpeed = settingsStore.maxSpeed
  const accelerationRate = settingsStore.accelerationRate

  // Update acceleration and speed
  let isAccelerating = false
  if (isNearWallOrTrail) {
    isAccelerating = true
    const newSpeed = Math.min(
      playerStore.currentSpeed + accelerationRate,
      maxSpeed
    )
    // Update player speed
    playerStore.setSpeed(newSpeed)
  } else {
    isAccelerating = false
    const newSpeed = Math.max(
      playerStore.currentSpeed - accelerationRate / 5,
      baseSpeed
    )
    // Update player speed
    playerStore.setSpeed(newSpeed)
  }

  // Update player position
  player.updatePosition(playerStore.currentSpeed)

  // Update trail position to follow player
  trailManager.updateTrail(player.object.position.clone())

  // Check for collisions
  const collisionResult = checkCollision(
    player.object,
    sceneObjects.walls || [],
    trailMeshes,
    [] // Optional opponent trail segments
  )

  if (collisionResult.collided) {
    // Emit collision event
    eventStore.emit(GameEvent.PLAYER_COLLISION, collisionResult)
    endGame(gameStore.score)
    return
  }

  // Update visual effects
  if (sceneObjects.speedLines) {
    updateSpeedLines(
      sceneObjects.speedLines,
      player.object,
      playerStore.direction,
      isAccelerating,
      playerStore.currentSpeed,
      baseSpeed,
      maxSpeed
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
  gameStore.incrementScore(playerStore.currentSpeed * 10 * deltaTime)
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
  const eventStore = useEventStore()

  // Get trail manager from scene objects
  const trailManager = sceneObjects.trailManager as TrailManager

  // Reset game time
  gameTime = 0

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

  // Clear all trails
  if (trailManager) {
    trailManager.clearTrail()
  }

  // Emit game start event
  eventStore.emit(GameEvent.GAME_START, {})
}