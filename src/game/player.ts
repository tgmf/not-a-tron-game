// src/game/player.ts
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { usePlayerStore } from '../stores/playerStore'

export default class Player {
  object: THREE.Object3D
  model: THREE.Object3D | null
  direction: THREE.Vector3
  collider: THREE.Box3

  constructor() {
    this.object = new THREE.Object3D()
    this.model = null
    this.direction = new THREE.Vector3(0, 0, 1)
    this.collider = new THREE.Box3()

    // Create a collision box
    const collisionGeometry = new THREE.BoxGeometry(0.9, 0.9, 0.9)
    const collisionMaterial = new THREE.MeshBasicMaterial({
      visible: false,
      transparent: true,
      opacity: 0
    })
    const collisionMesh = new THREE.Mesh(collisionGeometry, collisionMaterial)
    this.object.add(collisionMesh)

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
    this.direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle)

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

    // Update collider
    this.updateCollider()
  }

  updateCollider() {
    this.collider.setFromObject(this.object)
  }

  resetPosition() {
    this.object.position.set(0, 0, 0)
    this.object.rotation.set(0, 0, 0)
    this.direction.set(0, 0, 1)

    if (this.model) {
      this.model.rotation.y = Math.PI
    }

    // Try to update player store
    try {
      const playerStore = usePlayerStore()
      playerStore.resetPlayer()
    } catch (error) {
      console.warn("Failed to reset player store", error)
    }

    // Update collider
    this.updateCollider()
  }

  loadModel(path: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader()
      loader.load(
        path,
        (gltf) => {
          if (!path) {
            console.warn("No model path provided")
            return
          }

          const loader = new GLTFLoader()
          loader.load(
            path,
            (gltf) => {
              if (!gltf || !gltf.scene) {
                console.error("Failed to load model:", path)
                return
              }

              const model = gltf.scene
              model.scale.set(0.075, 0.075, 0.075)
              this.setModel(model)
            },
            (progress) => {
              console.log(`Loading model... ${(progress.loaded / progress.total) * 100}%`)
            },
            (error) => {
              console.error('Error loading model:', error)
            }
          )
          resolve()
        },
        undefined,
        (error) => {
          console.error('Error loading model, using fallback:', error)
          this.createFallbackGeometry()
          resolve()
        }
      )
    })
  }

  private createFallbackGeometry() {
    const geometry = new THREE.BoxGeometry(1, 0.5, 2)
    const material = new THREE.MeshPhongMaterial({ color: 0x00ffff })
    const mesh = new THREE.Mesh(geometry, material)
    this.setModel(mesh)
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