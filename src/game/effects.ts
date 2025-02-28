import * as THREE from 'three'
import { useGameStore } from '../stores/gameStore'

export const updateSpeedLines = (
    speedLines: THREE.LineSegments,
    player: THREE.Object3D,
    direction: THREE.Vector3,
    isAccelerating: boolean,
    currentSpeed: number,
    baseSpeed: number,
    maxSpeed: number
) => {
    if (!isAccelerating || currentSpeed <= baseSpeed) {
        speedLines.visible = false
        return
    }

    speedLines.visible = true
    const positions = speedLines.geometry.attributes.position.array as Float32Array
    const speedFactor = (currentSpeed - baseSpeed) / (maxSpeed - baseSpeed)

    // Position slightly behind the player
    const behindPlayer = player.position.clone().sub(direction.clone().multiplyScalar(0.5))

    // Calculate the count of speed lines
    const speedLineCount = positions.length / 6

    for (let i = 0; i < speedLineCount * 6; i += 6) {
        const spread = (Math.random() - 0.5) * 1 // Spread lines horizontally
        const length = (Math.random() * 200 + 3) * speedFactor // Longer lines

        // Calculate offset perpendicular to movement direction
        const perpendicular = new THREE.Vector3(-direction.z, 0, direction.x).multiplyScalar(spread)

        // Start point of the line (behind the player)
        positions[i] = behindPlayer.x + perpendicular.x
        positions[i + 1] = behindPlayer.y + 0.5
        positions[i + 2] = behindPlayer.z + perpendicular.z

        // End point of the line (further behind)
        positions[i + 3] = positions[i] - direction.x * length
        positions[i + 4] = behindPlayer.y + 0.5
        positions[i + 5] = positions[i + 2] - direction.z * length
    }

    speedLines.geometry.attributes.position.needsUpdate = true

    // Adjust opacity based on speed
    const material = speedLines.material as THREE.LineBasicMaterial
    material.opacity = Math.min(speedFactor * 1.5, 1)
}