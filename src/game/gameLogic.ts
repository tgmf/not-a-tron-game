// src/game/gameLogic.ts
import * as THREE from 'three'
import { useGameStore } from '../stores/gameStore'
import { usePlayerStore } from '../stores/playerStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useEventStore, GameEvent } from '../stores/eventStore'
import { checkCollision, checkProximity, CollisionType } from './collision'
import { updateCameraPosition, updateOrbitingCamera } from './camera'
import { updateSpeedLines } from './effects'
import { updateSpeedIndicator, updateSpeedIndicatorPosition } from './ui'
import { finalizeTrailSegment, createTrailSegment, updateActiveTrailSegment } from './trail'

// Trail state (local to this module)
let activeTrailSegment: THREE.Mesh | null = null;
let lastTrailPosition = new THREE.Vector3();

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

        // Finalize current trail segment
        if (activeTrailSegment) {
          finalizeTrailSegment(activeTrailSegment)
          activeTrailSegment = null
        }

        // Store the last trail position for the new segment
        lastTrailPosition.copy(player.object.position)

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

  // Update game time
  gameStore.updateGameTime(deltaTime)

  // Always update camera, even when game is over
  if (sceneObjects.camera) {
    // Use orbiting camera when player is not moving OR when game is over
    if (!playerStore.isMoving || !gameStore.isPlaying) {
      updateOrbitingCamera(
        sceneObjects.camera,
        player.object,
        5, // orbit radius
        0.001 // orbit speed
      );
    } else {
      // Use following camera when player is moving and game is playing
      updateCameraPosition(
        sceneObjects.camera,
        player.object,
        playerStore.isMoving
      );
    }
  }

  // If not playing, don't update anything else beyond this point
  if (!gameStore.isPlaying) {
    return
  }

  // If not moving, don't update player position
  if (!playerStore.isMoving) {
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
    endGame(gameStore.score, sceneObjects)
    return
  }

  // Update trail
  updateTrail(player, sceneObjects.scene, sceneObjects.trailSegments || [])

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

  // Update speed indicator
  if (sceneObjects.speedIndicator) {
    updateSpeedIndicatorPosition(
      player.object,
      sceneObjects.speedIndicator
    )
    updateSpeedIndicator(
      playerStore.currentSpeed,
      settingsStore.maxSpeed,
      sceneObjects.speedIndicator
    )
  }

  // Increment score based on current speed
  gameStore.incrementScore(playerStore.currentSpeed * 10 * deltaTime)
}

// Update the player's trail
const updateTrail = (
  player: any,
  scene: THREE.Scene,
  trailSegments: THREE.Mesh[]
) => {
  const playerPosition = player.object.position
  const playerDirection = usePlayerStore().direction

  // If no active trail segment, create one
  if (!activeTrailSegment) {
    activeTrailSegment = createTrailSegment(
      scene,
      playerPosition.clone(),
      playerDirection,
      trailSegments
    )
    lastTrailPosition.copy(playerPosition)
  }

  // Update the active trail segment
  updateActiveTrailSegment(
    activeTrailSegment,
    lastTrailPosition,
    playerPosition.clone()
  )
}

// End the game
export const endGame = (finalScore: number, sceneObjects?: any) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()
  const eventStore = useEventStore()
  const settingsStore = useSettingsStore()

  // Update game state
  gameStore.endGame()
  playerStore.setMoving(false)

  // Update speed indicator one last time to show reset speed
  if (sceneObjects && sceneObjects.speedIndicator) {
    updateSpeedIndicator(
      playerStore.currentSpeed,
      settingsStore.maxSpeed,
      sceneObjects.speedIndicator
    )
  }

  // Emit game end event
  eventStore.emit(GameEvent.GAME_END, { score: finalScore })
}

// Reset the game state for a new game
export const resetGame = (player: any, sceneObjects: any) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()
  const eventStore = useEventStore()
  const settingsStore = useSettingsStore()

  // Reset trail variables
  activeTrailSegment = null
  lastTrailPosition = new THREE.Vector3()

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
  if (sceneObjects.trailSegments) {
    sceneObjects.trailSegments.forEach((segment: THREE.Mesh) => {
      if (sceneObjects.scene) {
        sceneObjects.scene.remove(segment)
      }
      if (segment.geometry) {
        segment.geometry.dispose()
      }
      if (segment.material) {
        if (Array.isArray(segment.material)) {
          segment.material.forEach((mat) => mat.dispose())
        } else {
          segment.material.dispose()
        }
      }
    })
    sceneObjects.trailSegments.length = 0
  }

  // Reset speed indicator
  if (sceneObjects.speedIndicator) {
    updateSpeedIndicator(
      playerStore.currentSpeed,
      settingsStore.maxSpeed,
      sceneObjects.speedIndicator
    )
  }

  // Emit game start event
  eventStore.emit(GameEvent.GAME_START, {})
}