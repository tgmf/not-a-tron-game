import { CollisionResult, CollisionType } from '@/types/game.types'
import Player from '@/game/player'
import * as THREE from 'three'

// Check if player is near walls or trail segments (for speed boost)
export const checkProximity = (
  player: Player,
  walls: THREE.Object3D[],
  trailSegments: THREE.Mesh[]
): boolean => {
  // Create a proximity box around the player
  const playerBox = new THREE.Box3().setFromObject(player.object)
  playerBox.expandByScalar(2.5) // Proximity detection range

  // Check proximity with walls
  for (const wall of walls) {
    const wallBox = new THREE.Box3().setFromObject(wall)
    if (playerBox.intersectsBox(wallBox)) {
      return true
    }
  }

  // Check proximity with trail segments
  for (let i = 0; i < trailSegments.length - 2; i++) {
    // Ignore last two segments to prevent self-detection
    const segment = trailSegments[i]
    const segmentBox = new THREE.Box3().setFromObject(segment)
    if (playerBox.intersectsBox(segmentBox)) {
      return true
    }
  }

  return false
}

// Check if player has collided with walls, trail segments, or opponent
export const checkCollision = (
  player: Player,
  walls: THREE.Object3D[],
  trailSegments: THREE.Mesh[],
  opponentPlayer?: Player,
  opponentTrailSegments: THREE.Mesh[] = []
): CollisionResult => {
  // Get the standard bounding box from the object
  const fullPlayerBox = new THREE.Box3().setFromObject(player.object);

  // Get the center and size
  const center = new THREE.Vector3();
  fullPlayerBox.getCenter(center);

  const size = new THREE.Vector3();
  fullPlayerBox.getSize(size);

  // Get the player's direction vector
  const direction = new THREE.Vector3();
  // We'll assume the playerObject has a quaternion that represents its rotation
  // and that the default facing direction is along the Z axis
  const zAxis = new THREE.Vector3(0, 0, 1);
  direction.copy(zAxis).applyQuaternion(player.object.quaternion).normalize();

  // The world-space bounding box is axis-aligned, so the bike's length lies along
  // whichever world axis it is currently travelling on (turns are always 90°)
  const lengthAxis = Math.abs(direction.x) > Math.abs(direction.z) ? 'x' : 'z';

  // Create an adjusted box center that's shifted slightly forward
  // This effectively contracts the box from the back side
  const adjustedCenter = center.clone().add(
    direction.clone().multiplyScalar(size[lengthAxis] * 0.25) // Shift forward by 25% of length
  );

  // Create a slightly smaller box
  const adjustedSize = size.clone();
  adjustedSize[lengthAxis] *= 0.25; // Reduce length to 25% of original

  // Create the adjusted collision box
  const playerBox = new THREE.Box3();
  playerBox.setFromCenterAndSize(adjustedCenter, adjustedSize);

  // Check collision with walls
  for (const wall of walls) {
    const wallBox = new THREE.Box3().setFromObject(wall)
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
  for (let i = 0; i < trailSegments.length - 2; i++) {
    const segment = trailSegments[i]
    const segmentBox = new THREE.Box3().setFromObject(segment)
    if (playerBox.intersectsBox(segmentBox)) {
      return {
        collided: true,
        type: CollisionType.TRAIL,
        point: player.object.position.clone()
      }
    }
  }

  // Check collision with opponent's trail segments
  for (const segment of opponentTrailSegments) {
    const segmentBox = new THREE.Box3().setFromObject(segment)
    if (playerBox.intersectsBox(segmentBox)) {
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