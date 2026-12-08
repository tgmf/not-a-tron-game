import * as THREE from 'three'

// Camera offset constants
const cameraMovingOffset = new THREE.Vector3(0.1, 5, -8) // Camera offset from player while moving
const cameraStandingOffset = new THREE.Vector3(0, 2, 3) // Camera offset from player while standing
const cameraLerpFactor = 0.15 // Camera animation speed (fraction of remaining distance per 60fps frame)
const forwardAxis = new THREE.Vector3(0, 0, 1)

// Phones: follow closer so the bike isn't tiny on a small screen
const SMALL_SCREEN_SIZE = 600 // CSS px, shortest screen side
const SMALL_SCREEN_CAMERA_SCALE = 0.6
const cameraOffsetScale = () =>
  Math.min(window.innerWidth, window.innerHeight) < SMALL_SCREEN_SIZE ? SMALL_SCREEN_CAMERA_SCALE : 1

export const updateCameraPosition = (
  camera: THREE.PerspectiveCamera,
  player: THREE.Object3D,
  isMoving: boolean,
  deltaTime = 1 / 60,
  immediate = false
) => {
  // Calculate the ideal offset based on the player's current direction
  const idealOffset = isMoving ? cameraMovingOffset : cameraStandingOffset

  // Rotate the offset based on the player's current rotation
  const rotatedOffset = idealOffset.clone().multiplyScalar(cameraOffsetScale()).applyQuaternion(player.quaternion)

  // Calculate the ideal camera position
  const idealPosition = player.position.clone().add(rotatedOffset)

  // Set the camera position (frame-rate independent smoothing)
  if (immediate) {
    camera.position.copy(idealPosition)
  } else {
    const alpha = 1 - Math.pow(1 - cameraLerpFactor, deltaTime * 60)
    camera.position.lerp(idealPosition, alpha)
  }

  // Always look at a point slightly ahead of the player
  const forward = forwardAxis.clone().applyQuaternion(player.quaternion)
  const lookAtPosition = player.position.clone().add(forward)
  camera.lookAt(lookAtPosition)
}

let orbitAngle = 0;

export const updateOrbitingCamera = (
  camera: THREE.PerspectiveCamera,
  player: THREE.Object3D,
  deltaTime: number,
  orbitRadius: number = 5,
  orbitSpeed: number = 0.06, // radians per second
  orbitHeight: number = 4
) => {
  // Increment the orbit angle
  orbitAngle += orbitSpeed * deltaTime;

  // Calculate the camera position on a circle around the player
  const x = player.position.x + orbitRadius * Math.cos(orbitAngle);
  const z = player.position.z + orbitRadius * Math.sin(orbitAngle);

  // Set the camera position with the height offset
  camera.position.set(x, player.position.y + orbitHeight, z);

  // Always look at the player
  camera.lookAt(player.position);

  return orbitAngle;
}
