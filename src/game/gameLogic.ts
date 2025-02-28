import * as THREE from 'three'
import Player from './player'
import { updateCameraPosition } from './camera'
import { checkCollision, checkProximity, CollisionType } from './collision'
import { updateScoreIndicatorPosition } from './ui'

export const baseSpeed = 0.1
const maxSpeed = 10
const accelerationRate = 0.005
let isAccelerating = false

const trailSegments: THREE.Mesh[] = []
const activeTrailSegment: THREE.Mesh | null = null
const lastTrailPosition = new THREE.Vector3()

export const handleKeyDown = (
  event: KeyboardEvent,
  player: Player,
  direction: THREE.Vector3,
  isMoving: boolean,
  currentSpeed: { value: number }
) => {
  switch (event.code) {
    case 'Space':
      isMoving = !isMoving
      break
    case 'ArrowLeft':
    case 'ArrowRight':
      if (isMoving) {
        const rotationAngle = event.code === 'ArrowLeft' ? Math.PI / 2 : -Math.PI / 2
        player.rotate(rotationAngle)
        direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationAngle)
        currentSpeed.value = Math.max(currentSpeed.value * (2 / 3), baseSpeed)
      }
  }
}

export const updatePlayerPosition = (
  player: Player,
  direction: THREE.Vector3,
  isMoving: boolean,
  camera: THREE.PerspectiveCamera,
  gameStore: any,
  opponentTrailSegments: THREE.LineSegments[],
  currentSpeed: { value: number }
) => {
  if (isMoving) {
    const isNearWallOrTrail = checkProximity(player, walls, trailSegments)

    if (isNearWallOrTrail) {
      isAccelerating = true
      currentSpeed.value = Math.min(currentSpeed.value + accelerationRate, maxSpeed)
    } else {
      isAccelerating = false
      currentSpeed.value = Math.max(currentSpeed.value - accelerationRate / 5, baseSpeed)
    }

    player.updatePosition(currentSpeed.value)

    const collisionResult = checkCollision(player, walls, trailSegments, opponentTrailSegments)
    if (collisionResult.collided) {
      if (collisionResult.type === CollisionType.PLAYER) {
        // Handle bonus points for opponent
        gameStore.addBonusPointsToOpponent()
      }
      endGame()
      return
    }

    updateTrail(player, trailSegments, activeTrailSegment, lastTrailPosition)
    updateSpeedLines(player, direction, currentSpeed, baseSpeed, maxSpeed, speedLines)

    gameStore.updatePlayerPosition({
      x: player.object.position.x,
      y: player.object.position.y,
      z: player.object.position.z
    })

    updateCameraPosition(camera, player.object, direction, isMoving)
    updateScoreIndicatorPosition(player, scoreIndicator)
  }
}

export const updateTrail = (
  player: Player,
  trailSegments: THREE.Mesh[],
  activeTrailSegment: THREE.Mesh | null,
  lastTrailPosition: THREE.Vector3
) => {
  const currentPosition = player.object.position.clone()
  if (lastTrailPosition.distanceTo(currentPosition) > 1) {
    const geometry = new THREE.BoxGeometry(1, 1, 1)
    const material = new THREE.MeshBasicMaterial({ color: 0xff0000 })
    const trailSegment = new THREE.Mesh(geometry, material)
    trailSegment.position.copy(currentPosition)
    trailSegments.push(trailSegment)
    scene.add(trailSegment)
    lastTrailPosition.copy(currentPosition)
  }
}

export const endGame = () => {
  isMoving = false
  gameStore.endGame()
  alert('Game Over! Your score: ' + parseInt(gameScore.value) + '!')
  resetGame()
}
