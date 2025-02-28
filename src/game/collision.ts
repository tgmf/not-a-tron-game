import * as THREE from 'three'
import Player from './player'

export enum CollisionType {
  WALL,
  TRAIL,
  PLAYER // For future use
}

export const checkProximity = (
  player: Player,
  walls: THREE.Object3D[],
  trailSegments: THREE.LineSegments[]
): boolean => {
  const playerBox = new THREE.Box3().setFromObject(player.object)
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
    // Ignore last two segments
    const segment = trailSegments[i]
    const segmentBox = new THREE.Box3().setFromObject(segment)
    if (playerBox.intersectsBox(segmentBox)) {
      return true
    }
  }

  return false
}

export const checkCollision = (
  player: Player,
  walls: THREE.Object3D[],
  trailSegments: THREE.LineSegments[],
  opponentTrailSegments: THREE.LineSegments[]
): { type: CollisionType; collided: boolean } => {
  const playerBox = new THREE.Box3().setFromObject(player.object)

  // Check collision with walls
  for (const wall of walls) {
    const wallBox = new THREE.Box3().setFromObject(wall)
    wallBox.expandByScalar(0.1) // Small buffer for wall collisions
    if (playerBox.intersectsBox(wallBox)) {
      return { type: CollisionType.WALL, collided: true }
    }
  }

  // Check collision with own trail segments
  for (let i = 0; i < trailSegments.length - 2; i++) {
    // Ignore last two segments
    const segment = trailSegments[i]
    const segmentBox = new THREE.Box3().setFromObject(segment)
    if (playerBox.intersectsBox(segmentBox)) {
      return { type: CollisionType.TRAIL, collided: true }
    }
  }

  // Check collision with opponent's trail segments
  for (const segment of opponentTrailSegments) {
    const segmentBox = new THREE.Box3().setFromObject(segment)
    if (playerBox.intersectsBox(segmentBox)) {
      return { type: CollisionType.PLAYER, collided: true }
    }
  }

  return { type: null, collided: false }
}
