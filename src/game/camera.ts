import * as THREE from 'three'
import { ref } from 'vue'

const cameraMovingOffset = new THREE.Vector3(0.1, 5, -8) // Camera offset from player while moving
const cameraStandingOffset = new THREE.Vector3(0, 2, 3) // Camera offset from player while standing
const cameraLerpFactor = 0.08 // Adjust this to control camera animation speed

export const updateCameraPosition = (
  camera: THREE.PerspectiveCamera,
  player: THREE.Object3D,
  direction: THREE.Vector3,
  isMoving: boolean,
  immediate = false
) => {
  // Calculate the ideal offset based on the player's current direction
  const idealOffset = isMoving ? cameraMovingOffset : cameraStandingOffset
  // const rotatedOffset = idealOffset.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), player.object.rotation.y);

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
  // const lookAtPosition = player.object.position.clone().add(direction.value.clone().multiplyScalar(1));
  camera.lookAt(lookAtPosition)
}

export const updateOrbitingCamera = (camera: THREE.PerspectiveCamera, player: THREE.Object3D) => {
  const orbitRadius = 10
  const orbitSpeed = 0.01
  const time = Date.now() * orbitSpeed
  const x = player.position.x + orbitRadius * Math.cos(time)
  const z = player.position.z + orbitRadius * Math.sin(time)
  camera.position.set(x, player.position.y + 5, z)
  camera.lookAt(player.position)
}
