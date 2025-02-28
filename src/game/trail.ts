import * as THREE from 'three'
import { useGameStore } from '../stores/gameStore'
import { createTrailMaterials } from '../materials/gameMaterials'

// Trail constants
const trailHeight = 1

// Create trail materials
let activeSegmentMaterial: THREE.ShaderMaterial
let inactiveSegmentMaterial: THREE.ShaderMaterial
let glowMaterial: THREE.ShaderMaterial

// Initialize trail materials
export const initTrailMaterials = (playerColor: THREE.Color) => {
    const materials = createTrailMaterials(playerColor)
    activeSegmentMaterial = materials.activeSegmentMaterial
    inactiveSegmentMaterial = materials.inactiveSegmentMaterial
    glowMaterial = materials.glowMaterial

    return materials
}

// Create a new trail segment when player changes direction
export const createTrailSegment = (
    scene: THREE.Scene,
    position: THREE.Vector3,
    direction: THREE.Vector3,
    trailSegments: THREE.Mesh[]
) => {
    // Create trail segment geometry
    const segmentGeometry = new THREE.PlaneGeometry(1, trailHeight)
    const segment = new THREE.Mesh(segmentGeometry, activeSegmentMaterial.clone())
    scene.add(segment)

    // Position the segment
    segment.position.copy(position)
    segment.position.y = trailHeight / 2

    // Orient the segment
    segment.lookAt(position.clone().add(direction))
    segment.rotateY(Math.PI / 2)

    // Add to array of segments
    trailSegments.push(segment)

    return segment
}

// Update the active trail segment
export const updateActiveTrailSegment = (
    activeSegment: THREE.Mesh,
    startPosition: THREE.Vector3,
    currentPosition: THREE.Vector3
) => {
    if (!activeSegment) return

    // Calculate trail length
    const trailLength = currentPosition.distanceTo(startPosition)

    // Update segment scale to match trail length
    activeSegment.scale.x = trailLength

    // Position the segment at the midpoint between start and current position
    const midPoint = new THREE.Vector3().addVectors(currentPosition, startPosition).multiplyScalar(0.5)
    activeSegment.position.copy(midPoint)
    activeSegment.position.y = trailHeight / 2

    // Orient the segment to match the trail direction
    const movementDirection = new THREE.Vector3().subVectors(currentPosition, startPosition).normalize()
    activeSegment.lookAt(activeSegment.position.clone().add(movementDirection))
    activeSegment.rotateY(Math.PI / 2)

    // Update trail length in shader
    const material = activeSegment.material as THREE.ShaderMaterial
    if (material.uniforms && material.uniforms.trailLength) {
        material.uniforms.trailLength.value = trailLength
    }
}

// Complete the current trail segment and start a new one
export const finalizeTrailSegment = (
    activeSegment: THREE.Mesh
) => {
    if (!activeSegment) return

    // Change material to inactive
    activeSegment.material = inactiveSegmentMaterial.clone()
}

// Update trail animation (glow effect, etc.)
export const updateTrailEffects = (
    trailSegments: THREE.Mesh[],
    time: number
) => {
    // Update time uniform for all trail segments that have glow effect
    trailSegments.forEach(segment => {
        const material = segment.material as THREE.ShaderMaterial
        if (material.uniforms && material.uniforms.time) {
            material.uniforms.time.value = time
        }
    })
}

// Clear all trail segments
export const clearTrails = (
    scene: THREE.Scene,
    trailSegments: THREE.Mesh[]
) => {
    // Remove all trail segments from the scene
    trailSegments.forEach(segment => {
        scene.remove(segment)
        if (segment.geometry) {
            segment.geometry.dispose()
        }
        if (segment.material) {
            if (Array.isArray(segment.material)) {
                segment.material.forEach(material => material.dispose())
            } else {
                segment.material.dispose()
            }
        }
    })

    // Clear the array
    trailSegments.length = 0
}