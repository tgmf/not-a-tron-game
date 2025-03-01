import * as THREE from 'three'
import { useGameStore } from '../stores/gameStore'

// Camera offset constants
const cameraMovingOffset = new THREE.Vector3(0.1, 5, -8) // Camera offset from player while moving
const cameraStandingOffset = new THREE.Vector3(0, 2, 3) // Camera offset from player while standing
const cameraLerpFactor = 0.08 // Camera animation speed

export const updateCameraPosition = (
  camera: THREE.PerspectiveCamera,
  player: THREE.Object3D,
  isMoving: boolean,
  immediate = false
) => {
  const gameStore = useGameStore()
  const direction = gameStore.playerDirection

  // Calculate the ideal offset based on the player's current direction
  const idealOffset = isMoving ? cameraMovingOffset : cameraStandingOffset

  // Rotate the offset based on the player's current rotation
  const rotatedOffset = idealOffset.clone().applyQuaternion(player.quaternion)

  // Calculate the ideal camera position
  const idealPosition = player.position.clone().add(rotatedOffset)

  // Set the camera position
  if (immediate) {
    camera.position.copy(idealPosition)
  } else {
    camera.position.lerp(idealPosition, cameraLerpFactor)
  }

  // Always look at a point slightly ahead of the player
  const lookAtPosition = player.position
    .clone()
    .add(direction.clone().applyQuaternion(player.quaternion).multiplyScalar(1))
  camera.lookAt(lookAtPosition)
}

let orbitAngle = 0;

export const updateOrbitingCamera = (
  camera: THREE.PerspectiveCamera,
  player: THREE.Object3D,
  orbitRadius: number = 5,
  orbitSpeed: number = 0.001,
  orbitHeight: number = 4
) => {
  // Increment the orbit angle
  orbitAngle += orbitSpeed;

  // Calculate the camera position on a circle around the player
  const x = player.position.x + orbitRadius * Math.cos(orbitAngle);
  const z = player.position.z + orbitRadius * Math.sin(orbitAngle);

  // Set the camera position with the height offset
  camera.position.set(x, player.position.y + orbitHeight, z);

  // Always look at the player
  camera.lookAt(player.position);

  return orbitAngle;
}