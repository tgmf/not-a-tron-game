import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export default class Player {
  object: THREE.Object3D
  model: THREE.Object3D | null
  direction: THREE.Vector3

  constructor() {
    this.object = new THREE.Object3D()
    this.model = null
    this.direction = new THREE.Vector3(0, 0, 1)
  }

  setModel(model: THREE.Object3D) {
    this.model = model
    this.model.rotation.y = Math.PI
    this.object.add(this.model)
  }

  rotate(angle: number) {
    this.object.rotateY(angle)
    this.direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle)
    if (this.model) {
      // this.model.rotation.y = Math.PI
    }
  }

  updatePosition(speed: number) {
    this.object.position.add(this.direction.clone().multiplyScalar(speed))
  }

  resetPosition() {
    this.object.position.set(0, 0, 0)
    this.object.rotation.set(0, 0, 0)
    this.direction.set(0, 0, 1)
    if (this.model) {
      this.model.rotation.y = Math.PI
    }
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
}
