import { useGameStore } from '../stores/gameStore'
import { usePlayerStore } from '../stores/playerStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useEventStore, GameEvent } from '../stores/eventStore'
import { checkCollision, checkProximity } from './collision'
import { updateCameraPosition } from './camera'
import { updateSpeedLines } from './effects'
import { updateSpeedIndicator, updateSpeedIndicatorPosition } from './ui'
import Player from './player'
import { memoryManager } from './memoryManager'
import {
  getRemoteTrailMeshes,
  isOnline,
  pickSpawnPoint,
  sendDie,
  sendSpawn,
  sendState,
  sendTurn
} from './multiplayer'

// Handle keyboard input
export const handleKeyDown = (
  event: KeyboardEvent,
  player: Player,
  sceneObjects: any
) => {
  const playerStore = usePlayerStore()
  const eventStore = useEventStore()

  switch (event.code) {
    case 'Space':
      // Toggle movement
      playerStore.setMoving(!playerStore.isMoving)
      if (useGameStore().isPlaying) sendState()

      // Show/hide speed indicator based on movement state
      if (sceneObjects.speedIndicator) {
        sceneObjects.speedIndicator.visible = playerStore.isMoving;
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

        // Create a turn in the trail using the TrailManager
        if (sceneObjects.trailManager) {
          sceneObjects.trailManager.createTurn(
            player.object.position.clone(),
            playerStore.direction
          )
        }

        // Reduce speed when turning
        const currentSpeed = playerStore.currentSpeed
        const baseSpeed = useSettingsStore().baseSpeed
        playerStore.setSpeed(Math.max(currentSpeed * (2 / 3), baseSpeed))
        sendTurn()

        // Emit turn event
        eventStore.emit(GameEvent.PLAYER_TURN, { angle: rotationAngle })
      }
      break

    case 'KeyM':
      // Toggle memory debug display
      memoryManager.toggleDebugDisplay()
      break

    case 'KeyG':
      // Force garbage collection (if available)
      if (event.ctrlKey) {
        memoryManager.forceGarbageCollection()
      }
      break
  }
}

// Update player position and game state
export const updateGame = (
  player: Player,
  sceneObjects: any,
  deltaTime: number = 1 / 60
) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()
  const settingsStore = useSettingsStore()
  const eventStore = useEventStore()

  // Update game time
  gameStore.updateGameTime(deltaTime)

  // (Camera is updated once per rendered frame in GameCanvas)

  // If not playing, don't update anything else beyond this point
  if (!gameStore.isPlaying) {
    return
  }

  // If not moving, don't update player position
  if (!playerStore.isMoving) {
    return
  }

  // Get trail meshes for collision detection
  const trailMeshes = sceneObjects.trailManager
    ? sceneObjects.trailManager.getTrailMeshes()
    : [];
  const remoteTrailMeshes = getRemoteTrailMeshes()

  // Update memory manager with current trail count
  if (sceneObjects.trailManager) {
    memoryManager.updateTrailSegmentCount(sceneObjects.trailManager.segments.length)
  }

  // Check proximity to walls or trails for speed boost
  // (own trail last: checkProximity skips the final two segments to avoid self-detection)
  const isNearWallOrTrail = checkProximity(
    player,
    sceneObjects.walls || [],
    [...remoteTrailMeshes, ...trailMeshes]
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
      playerStore.currentSpeed - accelerationRate / 10,
      baseSpeed
    )
    // Update player speed
    playerStore.setSpeed(newSpeed)
  }

  // Update player position
  player.updatePosition(playerStore.currentSpeed)

  // Check for collisions
  const collisionResult = checkCollision(
    player,
    sceneObjects.walls || [],
    trailMeshes,
    undefined,
    remoteTrailMeshes
  )

  if (collisionResult.collided) {
    // Emit collision event
    eventStore.emit(GameEvent.PLAYER_COLLISION, collisionResult)
    endGame(gameStore.score, sceneObjects)
    return
  }

  // Update trail using TrailManager
  updateTrail(player, sceneObjects)

  // Update trail effects animation
  if (sceneObjects.trailManager) {
    sceneObjects.trailManager.updateEffects(gameStore.gameTime);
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

  // Update speed indicator
  if (sceneObjects.speedIndicator) {
    // Only show speed indicator when player is moving
    sceneObjects.speedIndicator.visible = playerStore.isMoving;

    updateSpeedIndicatorPosition(
      player.object,
      sceneObjects.speedIndicator
    )
    updateSpeedIndicator(
      playerStore.currentSpeed,
      settingsStore.maxSpeed,
      sceneObjects.speedIndicator,
      false // Not showing max speed during gameplay
    )
  }

  // Increment score based on current speed
  gameStore.incrementScore(playerStore.currentSpeed * 10 * deltaTime)
}

// Update the player's trail using TrailManager
const updateTrail = (
  player: Player,
  sceneObjects: any
) => {
  if (!sceneObjects.trailManager) return;

  const trailManager = sceneObjects.trailManager;
  const playerPosition = player.object.position.clone();
  const playerDirection = usePlayerStore().direction;

  // If this is the first update, start a new trail
  if (trailManager.activeSegment === null) {
    trailManager.startTrail(playerPosition, playerDirection);
  } else {
    // Update the existing trail
    trailManager.updateTrail(playerPosition);
  }
}

// End the game
export const endGame = (finalScore: number, sceneObjects: any) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()
  const eventStore = useEventStore()
  const settingsStore = useSettingsStore()

  // Update game state
  gameStore.endGame()
  playerStore.setMoving(false)
  sendDie()

  // Update speed indicator to show max speed achieved
  if (sceneObjects && sceneObjects.speedIndicator) {
    // Keep the speed indicator visible on game over
    sceneObjects.speedIndicator.visible = true;
    updateSpeedIndicator(
      playerStore.maxSpeed,
      settingsStore.maxSpeed,
      sceneObjects.speedIndicator,
      true // Show as max speed
    )
  }

  // Emit game end event
  eventStore.emit(GameEvent.GAME_END, {
    score: finalScore,
    maxSpeed: playerStore.maxSpeed
  })
}

// Reset the game state for a new game
export const resetGame = (player: Player, sceneObjects: any) => {
  const gameStore = useGameStore()
  const playerStore = usePlayerStore()
  const eventStore = useEventStore()
  const settingsStore = useSettingsStore()

  console.log('🎮 Starting new game...')

  // MEMORY CLEANUP - This is the key addition!
  memoryManager.cleanupBetweenGames(sceneObjects)

  // Reset game state (before positioning: it resets the player store)
  gameStore.startGame()

  // Reset player position (a free random spot when other players are around)
  const spawn = isOnline() ? pickSpawnPoint() : undefined
  player.resetPosition(spawn?.position, spawn?.direction)
  sendSpawn()

  // Reset camera
  if (sceneObjects.camera) {
    updateCameraPosition(
      sceneObjects.camera,
      player.object,
      false,
      undefined,
      true
    )
  }

  // Clear all trails using the TrailManager (already done in memory cleanup, but ensuring it's called)
  if (sceneObjects.trailManager) {
    sceneObjects.trailManager.clearTrail();
  }

  // Reset speed indicator with visibility based on player movement
  if (sceneObjects.speedIndicator) {
    // Set visibility based on initial player movement state
    sceneObjects.speedIndicator.visible = playerStore.isMoving;
    updateSpeedIndicator(
      playerStore.currentSpeed,
      settingsStore.maxSpeed,
      sceneObjects.speedIndicator,
      false // Not showing max speed
    )
  }

  // Emit game start event
  eventStore.emit(GameEvent.GAME_START, {})

  console.log('✅ New game started')
}