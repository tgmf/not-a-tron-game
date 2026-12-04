import * as THREE from 'three'

const behindPlayer = new THREE.Vector3()

// Hide the speed lines and clear their old positions (between games)
export const resetSpeedLines = (speedLines: THREE.LineSegments) => {
    const position = speedLines.geometry.attributes.position
    ;(position.array as Float32Array).fill(0)
    position.needsUpdate = true
    speedLines.visible = false
}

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
    behindPlayer.copy(player.position).addScaledVector(direction, -0.5)

    // Calculate the count of speed lines
    const speedLineCount = positions.length / 6

    for (let i = 0; i < speedLineCount * 6; i += 6) {
        const spread = (Math.random() - 0.5) * 1 // Spread lines horizontally
        const length = (Math.random() * 200 + 3) * speedFactor // Longer lines

        // Start point of the line (behind the player), offset perpendicular to movement direction
        positions[i] = behindPlayer.x - direction.z * spread
        positions[i + 1] = behindPlayer.y + 0.5
        positions[i + 2] = behindPlayer.z + direction.x * spread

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