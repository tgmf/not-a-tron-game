import { CollisionResult, CollisionType } from '@/types/game.types'
import Player from '@/game/player'
import * as THREE from 'three'

// Scratch objects reused every step instead of allocating new ones
const playerBox = new THREE.Box3()
const wallBox = new THREE.Box3()
const center = new THREE.Vector3()
const size = new THREE.Vector3()
const direction = new THREE.Vector3()
const Z_AXIS = new THREE.Vector3(0, 0, 1)

// Own trail: the newest two segments are ignored to prevent self-detection
const OWN_TRAIL_SKIP = 2

// Check if player is near walls or trail segments (for speed boost)
export const checkProximity = (
  player: Player,
  walls: THREE.Object3D[],
  ownTrailBoxes: THREE.Box3[],
  otherTrailBoxes: THREE.Box3[] = []
): boolean => {
  // Create a proximity box around the player
  playerBox.setFromObject(player.object)
  playerBox.expandByScalar(2.5) // Proximity detection range

  // Check proximity with walls
  for (const wall of walls) {
    if (playerBox.intersectsBox(wallBox.setFromObject(wall))) {
      return true
    }
  }

  // Check proximity with trail segments
  for (let i = 0; i < ownTrailBoxes.length - OWN_TRAIL_SKIP; i++) {
    if (playerBox.intersectsBox(ownTrailBoxes[i])) {
      return true
    }
  }
  for (const box of otherTrailBoxes) {
    if (playerBox.intersectsBox(box)) {
      return true
    }
  }

  return false
}

// Check if player has collided with walls, trail segments, or opponent
export const checkCollision = (
  player: Player,
  walls: THREE.Object3D[],
  trailBoxes: THREE.Box3[],
  opponentPlayer?: Player,
  opponentTrailBoxes: THREE.Box3[] = []
): CollisionResult => {
  // Get the standard bounding box from the object, then its center and size
  playerBox.setFromObject(player.object)
  playerBox.getCenter(center)
  playerBox.getSize(size)

  // Get the player's direction vector
  // We'll assume the playerObject has a quaternion that represents its rotation
  // and that the default facing direction is along the Z axis
  direction.copy(Z_AXIS).applyQuaternion(player.object.quaternion).normalize()

  // The world-space bounding box is axis-aligned, so the bike's length lies along
  // whichever world axis it is currently travelling on (turns are always 90°)
  const lengthAxis = Math.abs(direction.x) > Math.abs(direction.z) ? 'x' : 'z'

  // Shift the box center forward by 25% of the length
  // This effectively contracts the box from the back side
  center.addScaledVector(direction, size[lengthAxis] * 0.25)

  // Reduce length to 25% of original
  size[lengthAxis] *= 0.25

  // Create the adjusted collision box
  playerBox.setFromCenterAndSize(center, size)

  // Check collision with walls
  for (const wall of walls) {
    wallBox.setFromObject(wall)
    wallBox.expandByScalar(0.1) // Small buffer for wall collisions
    if (playerBox.intersectsBox(wallBox)) {
      return {
        collided: true,
        type: CollisionType.WALL,
        point: player.object.position.clone()
      }
    }
  }

  // Check collision with own trail segments (excluding the newest ones)
  for (let i = 0; i < trailBoxes.length - OWN_TRAIL_SKIP; i++) {
    if (playerBox.intersectsBox(trailBoxes[i])) {
      return {
        collided: true,
        type: CollisionType.TRAIL,
        point: player.object.position.clone()
      }
    }
  }

  // Check collision with opponent's trail segments
  for (const box of opponentTrailBoxes) {
    if (playerBox.intersectsBox(box)) {
      return {
        collided: true,
        type: CollisionType.PLAYER,
        point: player.object.position.clone()
      }
    }
  }

  return {
    collided: false,
    type: CollisionType.NONE
  }
}
