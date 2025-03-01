import * as THREE from 'three'
import { useGameStore } from '../stores/gameStore'

export enum CollisionType {
  NONE,
  WALL,
  TRAIL,
  PLAYER
}

export interface CollisionResult {
  collided: boolean
  type: CollisionType
  point?: THREE.Vector3
}

// Check if player is near walls or trail segments (for speed boost)
export const checkProximity = (
  playerObject: THREE.Object3D,
  walls: THREE.Object3D[],
  trailSegments: THREE.Mesh[]
): boolean => {
  // Create a proximity box around the player
  const playerBox = new THREE.Box3().setFromObject(playerObject)
  playerBox.expandByScalar(2) // Proximity detection range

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
  playerObject: THREE.Object3D,
  walls: THREE.Object3D[],
  trailSegments: THREE.Mesh[],
  opponentTrailSegments: THREE.Mesh[] = []
): CollisionResult => {
  // Get the standard bounding box from the object
  const fullPlayerBox = new THREE.Box3().setFromObject(playerObject);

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
  direction.copy(zAxis).applyQuaternion(playerObject.quaternion).normalize();

  // Create an adjusted box center that's shifted slightly forward
  // This effectively contracts the box from the back side
  const adjustedCenter = center.clone().add(
    direction.clone().multiplyScalar(size.z * 0.15) // Shift forward by 15% of length
  );

  // Create a slightly smaller box
  const adjustedSize = size.clone();
  adjustedSize.z *= 0.7; // Reduce length to 70% of original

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
        point: playerObject.position.clone()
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
        point: playerObject.position.clone()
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
        point: playerObject.position.clone()
      }
    }
  }

  return {
    collided: false,
    type: CollisionType.NONE
  }
}