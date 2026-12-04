import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { usePlayerStore } from '../stores/playerStore'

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
  return new THREE.Mesh(geometry, material)
}

export default class Player {
  object: THREE.Object3D
  model: THREE.Object3D | null
  direction: THREE.Vector3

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
    this.object.add(this.model)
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
    const movement = this.direction.clone().multiplyScalar(speed)
    this.object.position.add(movement)

    // Try to update player store with new position
    try {
      const playerStore = usePlayerStore()
      playerStore.updatePosition({
        x: this.object.position.x,
        y: this.object.position.y,
        z: this.object.position.z
      })
    } catch (error) {
      console.warn("Failed to update player store position", error)
    }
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