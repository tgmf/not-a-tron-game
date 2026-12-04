import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { usePlayerStore } from '../stores/playerStore'
import { DEFAULT_TRAIL_COLOR } from './trail'

export const BIKE_MODEL_PATH = `${import.meta.env.BASE_URL}models/light_cycle.glb`

// Each model file is loaded once; every bike gets its own clone
const modelCache = new Map<string, Promise<THREE.Object3D | null>>()

export const loadBikeModel = async (path: string): Promise<THREE.Object3D | null> => {
  if (!modelCache.has(path)) {
    modelCache.set(path, new GLTFLoader().loadAsync(path).then(
      (gltf) => {
        const model = gltf.scene
        model.scale.set(0.075, 0.075, 0.075)
        return model
      },
      (error) => {
        console.error('Error loading model:', error)
        return null
      }
    ))
  }
  const model = await modelCache.get(path)!
  return model ? model.clone() : null
}

export const createFallbackBike = (color = 0x00ffff): THREE.Object3D => {
  const geometry = new THREE.BoxGeometry(1, 0.5, 2)
  const material = new THREE.MeshPhongMaterial({ color })
  const bike = new THREE.Mesh(geometry, material)
  bike.userData.ownMaterial = true
  return bike
}

const BIKE_SATURATION = 0.8
const BIKE_LIGHTNESS = 0.5
const hsl = { h: 0, s: 0, l: 0 }

// Paint the bike in the hue of its trail color
export const paintBike = (bike: THREE.Object3D, trailColor: number) => {
  new THREE.Color(trailColor).getHSL(hsl)
  bike.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    // Model clones share the cached model's material: give each bike its own
    if (!child.userData.ownMaterial) {
      child.material = child.material.clone()
      child.userData.ownMaterial = true
    }
    child.material.color.setHSL(hsl.h, BIKE_SATURATION, BIKE_LIGHTNESS)
  })
}

// Dispose the materials paintBike gave this bike
export const disposeBikePaint = (bike: THREE.Object3D) => {
  bike.traverse((child) => {
    if (child instanceof THREE.Mesh && child.userData.ownMaterial) child.material.dispose()
  })
}

export default class Player {
  object: THREE.Object3D
  model: THREE.Object3D | null
  direction: THREE.Vector3
  color = DEFAULT_TRAIL_COLOR

  constructor() {
    this.object = new THREE.Object3D()
    this.model = null
    this.direction = new THREE.Vector3(0, 0, 1)

    // Initialize position
    this.resetPosition()
  }

  setModel(model: THREE.Object3D) {
    if (!model) return;

    this.model = model
    this.model.rotation.y = Math.PI
    paintBike(this.model, this.color)
    this.object.add(this.model)
  }

  setColor(color: number) {
    this.color = color
    if (this.model) paintBike(this.model, color)
  }

  rotate(angle: number) {
    this.object.rotateY(angle)
    // Snap to the exact axis so float drift never accumulates (turns are always 90°)
    this.direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle).round()

    // Try to update player store
    try {
      const playerStore = usePlayerStore()
      playerStore.updateDirection(this.direction)
    } catch (error) {
      console.warn("Failed to update player store direction", error)
    }

    // If model exists, ensure it maintains the correct orientation
    if (this.model) {
      this.model.rotation.y = Math.PI
    }
  }

  updatePosition(speed: number) {
    if (speed === undefined || isNaN(speed)) {
      console.warn("Invalid speed value:", speed)
      speed = 0.1 // Default safe speed
    }

    // Calculate new position
    this.object.position.addScaledVector(this.direction, speed)
  }

  resetPosition(position = new THREE.Vector3(0, 0, 0), direction = new THREE.Vector3(0, 0, 1)) {
    this.object.position.copy(position)
    this.direction.copy(direction)
    this.object.rotation.set(0, Math.atan2(direction.x, direction.z), 0)

    if (this.model) {
      this.model.rotation.y = Math.PI
    }

    // Try to update player store
    try {
      const playerStore = usePlayerStore()
      playerStore.resetPlayer()
      playerStore.updateDirection(this.direction)
    } catch (error) {
      console.warn("Failed to reset player store", error)
    }
  }

  async loadModel(path: string): Promise<void> {
    const model = await loadBikeModel(path)
    this.setModel(model ?? createFallbackBike())
  }

  // Get the current forward position (used for camera and trails)
  getForwardPosition(distance: number = 1): THREE.Vector3 {
    if (distance === undefined || isNaN(distance)) {
      distance = 1
    }

    return this.object.position.clone().add(
      this.direction.clone().multiplyScalar(distance)
    )
  }
}