import * as THREE from 'three'
import { TrailManager } from './trail'
import { BIKE_MODEL_PATH, createFallbackBike, disposeBikePaint, loadBikeModel, paintBike } from './player'

/**
 * Another player's bike and trail, driven by network messages.
 * Between messages the bike is predicted to keep going straight at its last speed.
 */
export class RemotePlayer {
  readonly object = new THREE.Object3D()
  readonly trail: TrailManager
  alive = false

  private scene: THREE.Scene
  private basePosition = new THREE.Vector3()
  private direction = new THREE.Vector3(0, 0, 1)
  private speed = 0 // units per second
  private moving = false
  private baseTime = 0

  constructor(scene: THREE.Scene, color: number) {
    this.scene = scene
    this.trail = new TrailManager(scene, color)
    this.object.visible = false
    scene.add(this.object)

    loadBikeModel(BIKE_MODEL_PATH).then((model) => {
      const bike = model ?? createFallbackBike(color)
      paintBike(bike, color)
      bike.rotation.y = Math.PI
      this.object.add(bike)
    })
  }

  spawn(position: THREE.Vector3, direction: THREE.Vector3) {
    this.trail.clearTrail()
    this.setState(position, direction, 0, false)
  }

  // Latest reported position and speed; prediction continues from here
  setState(position: THREE.Vector3, direction: THREE.Vector3, speed: number, moving: boolean) {
    this.alive = true
    this.object.visible = true
    this.basePosition.copy(position)
    this.direction.copy(direction)
    this.speed = speed
    this.moving = moving
    this.baseTime = performance.now()
    this.object.position.copy(position)
    this.object.rotation.y = Math.atan2(direction.x, direction.z)

    const active = this.trail.activeSegment
    if (moving && active === null) {
      this.trail.startTrail(position, direction)
    } else if (moving && active && active.direction.dot(direction) < 0.99) {
      // Heading changed without a corner on record (e.g. snapshot taken right after a turn)
      this.trail.updateTrail(position)
      this.trail.createTurn(position, direction)
    }
  }

  turn(position: THREE.Vector3, direction: THREE.Vector3, speed: number) {
    if (this.trail.activeSegment) {
      // End the current segment exactly at the corner (prediction may have overshot it)
      this.trail.updateTrail(position)
      this.trail.createTurn(position, direction)
    }
    this.setState(position, direction, speed, true)
  }

  die() {
    this.alive = false
    this.object.visible = false
    this.trail.clearTrail()
  }

  // Rebuild the whole trail from a snapshot (sent to players who just joined)
  restore(points: THREE.Vector3[], direction: THREE.Vector3, speed: number, moving: boolean) {
    this.trail.clearTrail()
    const corners = points.filter((p, i) => i === 0 || p.distanceTo(points[i - 1]) > 1e-6)

    if (corners.length >= 2) {
      const heading = (from: THREE.Vector3, to: THREE.Vector3) => to.clone().sub(from).normalize()
      this.trail.startTrail(corners[0], heading(corners[0], corners[1]))
      for (let i = 1; i < corners.length - 1; i++) {
        this.trail.updateTrail(corners[i])
        this.trail.createTurn(corners[i], heading(corners[i], corners[i + 1]))
      }
      this.trail.updateTrail(corners[corners.length - 1])
    }

    const position = corners[corners.length - 1] ?? this.basePosition
    this.setState(position, direction, speed, moving)
  }

  update(now: number) {
    if (!this.alive || !this.moving) return
    const elapsed = (now - this.baseTime) / 1000
    this.object.position.copy(this.basePosition).addScaledVector(this.direction, this.speed * elapsed)
    this.trail.updateTrail(this.object.position)
  }

  dispose() {
    this.scene.remove(this.object)
    disposeBikePaint(this.object)
    this.trail.dispose()
  }
}
