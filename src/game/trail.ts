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
    // Check if materials are initialized
    if (!activeSegmentMaterial) {
        // Initialize with default color if not already initialized
        const defaultColor = new THREE.Color(0xff00ff) // Pink/Purple default
        initTrailMaterials(defaultColor)
    }

    // Create trail segment geometry
    const segmentGeometry = new THREE.PlaneGeometry(1, trailHeight)

    // Clone materials to avoid sharing materials between segments
    const segmentMaterial = activeSegmentMaterial.clone()
    const segment = new THREE.Mesh(segmentGeometry, segmentMaterial)

    // Make sure the segment is added to the scene
    if (scene) {
        scene.add(segment)
    } else {
        console.error("Scene is undefined, cannot add trail segment")
        return segment
    }

    // Position the segment
    segment.position.copy(position)
    segment.position.y = trailHeight / 2

    // Orient the segment - using a safe approach to avoid undefined errors
    if (direction && direction.clone) {
        const lookAtPosition = position.clone().add(direction)
        segment.lookAt(lookAtPosition)
        segment.rotateY(Math.PI / 2)
    } else {
        // Default orientation if direction is invalid
        console.warn("Invalid direction for trail segment", direction)
        segment.rotation.y = Math.PI / 2
    }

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
    // Safety check
    if (!activeSegment || !startPosition || !currentPosition) {
        console.warn("Cannot update trail segment with undefined values", {
            activeSegment, startPosition, currentPosition
        })
        return
    }

    // Calculate trail length
    const trailLength = currentPosition.distanceTo(startPosition)

    // Update segment scale to match trail length
    activeSegment.scale.x = trailLength

    // Position the segment at the midpoint between start and current position
    const midPoint = new THREE.Vector3().addVectors(currentPosition, startPosition).multiplyScalar(0.5)
    activeSegment.position.copy(midPoint)
    activeSegment.position.y = trailHeight / 2

    // Orient the segment to match the trail direction
    const movementDirection = new THREE.Vector3().subVectors(currentPosition, startPosition)

    // Only normalize if the vector has length
    if (movementDirection.lengthSq() > 0) {
        movementDirection.normalize()
        activeSegment.lookAt(activeSegment.position.clone().add(movementDirection))
        activeSegment.rotateY(Math.PI / 2)
    }

    // Update trail length in shader
    const material = activeSegment.material as THREE.ShaderMaterial
    if (material && material.uniforms && material.uniforms.trailLength) {
        material.uniforms.trailLength.value = trailLength
    }
}

// Complete the current trail segment and start a new one
export const finalizeTrailSegment = (
    activeSegment: THREE.Mesh
) => {
    if (!activeSegment || !inactiveSegmentMaterial) {
        console.warn("Cannot finalize trail segment", {
            hasSegment: !!activeSegment,
            hasMaterial: !!inactiveSegmentMaterial
        })
        return
    }

    // Change material to inactive
    activeSegment.material = inactiveSegmentMaterial.clone()
}

// Update trail animation (glow effect, etc.)
export const updateTrailEffects = (
    trailSegments: THREE.Mesh[],
    time: number
) => {
    if (!trailSegments) return

    // Update time uniform for all trail segments that have glow effect
    trailSegments.forEach(segment => {
        if (!segment) return

        const material = segment.material as THREE.ShaderMaterial
        if (material && material.uniforms && material.uniforms.time) {
            material.uniforms.time.value = time
        }
    })
}

// Clear all trail segments
export const clearTrails = (
    scene: THREE.Scene,
    trailSegments: THREE.Mesh[]
) => {
    if (!scene || !trailSegments) return

    // Remove all trail segments from the scene
    trailSegments.forEach(segment => {
        if (!segment) return

        scene.remove(segment)
        if (segment.geometry) {
            segment.geometry.dispose()
        }
        if (segment.material) {
            if (Array.isArray(segment.material)) {
                segment.material.forEach(material => {
                    if (material) material.dispose()
                })
            } else {
                segment.material.dispose()
            }
        }
    })

    // Clear the array
    trailSegments.length = 0
}