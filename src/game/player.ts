import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { useGameStore } from '../stores/gameStore'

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
    this.model = model
    this.model.rotation.y = Math.PI
    this.object.add(this.model)
  }

  rotate(angle: number) {
    this.object.rotateY(angle)
    this.direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle)

    // Update game store
    const gameStore = useGameStore()
    gameStore.updatePlayerDirection(this.direction)
    gameStore.updatePlayerQuaternion(this.object.quaternion)

    // If model exists, ensure it maintains the correct orientation
    if (this.model) {
      this.model.rotation.y = Math.PI
    }
  }

  updatePosition(speed: number) {
    // Calculate new position
    this.object.position.add(this.direction.clone().multiplyScalar(speed))

    // Update game store with new position
    const gameStore = useGameStore()
    gameStore.updatePlayerPosition({
      x: this.object.position.x,
      y: this.object.position.y,
      z: this.object.position.z
    })

    // Update collider
    this.updateCollider()
  }

  updateCollider() {
    this.collider.setFromObject(this.object)
  }

  resetPosition() {
    this.object.position.set(0, 0.5, 0)
    this.object.rotation.set(0, 0, 0)
    this.direction.set(0, 0, 1)

    if (this.model) {
      this.model.rotation.y = Math.PI
    }

    // Update game store
    const gameStore = useGameStore()
    gameStore.updatePlayerPosition({
      x: this.object.position.x,
      y: this.object.position.y,
      z: this.object.position.z
    })
    gameStore.updatePlayerDirection(this.direction)
    gameStore.updatePlayerQuaternion(this.object.quaternion)

    // Update collider
    this.updateCollider()
  }

  loadModel(path: string) {
    const loader = new GLTFLoader()
    loader.load(
      path,
      (gltf) => {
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
  }

  // Get the current forward position (used for camera and trails)
  getForwardPosition(distance: number = 1): THREE.Vector3 {
    return this.object.position.clone().add(
      this.direction.clone().multiplyScalar(distance)
    )
  }
}