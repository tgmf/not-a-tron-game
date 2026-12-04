import * as THREE from 'three'
import { createTrailMaterials } from '../materials/gameMaterials'
import { memoryManager } from './memoryManager'

// Trail constants
const TRAIL_HEIGHT = 1.0
const TRAIL_OFFSET_Y = TRAIL_HEIGHT / 2
const OVERLAP_AMOUNT = 0

type TrailMaterials = {
    active: THREE.ShaderMaterial,
    inactive: THREE.ShaderMaterial,
    glow: THREE.ShaderMaterial
}

// Unified trail materials - cached for reuse between games
let trailMaterialsCache: TrailMaterials | null = null

const DEFAULT_TRAIL_COLOR = 0xff00ff

const buildTrailMaterials = (color: THREE.Color): TrailMaterials => {
    const materials = createTrailMaterials(color)
    return {
        active: materials.activeSegmentMaterial,
        inactive: materials.inactiveSegmentMaterial,
        glow: materials.glowMaterial
    }
}

/**
 * Initialize trail materials with the specified color (cached for reuse)
 */
export const initTrailMaterials = (playerColor: THREE.Color) => {
    // Return cached materials if they exist and match the color
    if (trailMaterialsCache) {
        // Check if color matches (simple check)
        const currentColor = trailMaterialsCache.active.uniforms.playerColor?.value
        if (currentColor && currentColor.equals(playerColor)) {
            return trailMaterialsCache
        }
    }

    trailMaterialsCache = buildTrailMaterials(playerColor)

    console.log('🎨 Trail materials initialized/cached')
    return trailMaterialsCache
}

/**
 * Dispose of cached trail materials (called during full game cleanup)
 */
const disposeMaterials = (materials: TrailMaterials) => {
    materials.active.dispose()
    materials.inactive.dispose()
    materials.glow.dispose()
}

export const disposeTrailMaterials = () => {
    if (trailMaterialsCache) {
        disposeMaterials(trailMaterialsCache)
        trailMaterialsCache = null
        console.log('🗑️ Trail materials disposed')
    }
}

/**
 * Main trail segment class to simplify trail management
 */
export class TrailSegment {
    mesh: THREE.Mesh
    startPoint: THREE.Vector3
    endPoint: THREE.Vector3
    direction: THREE.Vector3
    isActive: boolean
    private geometry: THREE.PlaneGeometry
    private materials: TrailMaterials

    constructor(
        scene: THREE.Scene,
        startPoint: THREE.Vector3,
        direction: THREE.Vector3,
        materials: TrailMaterials
    ) {
        this.materials = materials

        // Store initial values
        this.startPoint = startPoint.clone()
        this.endPoint = startPoint.clone()
        this.direction = direction.clone().normalize()
        this.isActive = true

        // Create geometry (each segment gets its own geometry for individual scaling)
        this.geometry = new THREE.PlaneGeometry(1, TRAIL_HEIGHT)

        // Create mesh with cloned active material (so we can modify uniforms independently)
        this.mesh = new THREE.Mesh(this.geometry, materials.active.clone())

        // Initial positioning - will be updated immediately
        this.mesh.position.copy(startPoint)
        this.mesh.position.y = TRAIL_OFFSET_Y

        // Add to scene
        scene.add(this.mesh)

        // Initialize with zero length
        this.updateGeometry()
    }

    /**
     * Update the trail segment to extend to the current position
     */
    update(currentPosition: THREE.Vector3): void {
        if (!this.isActive) return

        // Update endpoint
        this.endPoint.copy(currentPosition)

        // Update geometry to reflect new length
        this.updateGeometry()
    }

    /**
     * Extend this segment slightly past its endpoint
     * Used to ensure overlap at corners
     */
    extendEnd(amount: number = OVERLAP_AMOUNT): void {
        if (!this.isActive) return

        // Extend the endpoint in the current direction
        const extension = this.direction.clone().multiplyScalar(amount)
        this.endPoint.add(extension)

        // Update geometry
        this.updateGeometry()
    }

    /**
     * Extend this segment slightly before its start point
     * Used to ensure overlap at corners
     */
    extendStart(amount: number = OVERLAP_AMOUNT): void {
        if (!this.isActive) return

        // Extend the start point backward
        const extension = this.direction.clone().multiplyScalar(-amount)
        this.startPoint.add(extension)

        // Update geometry and position
        this.updateGeometry()
    }

    /**
     * Switch to another color's materials, keeping per-segment uniforms
     */
    setMaterials(materials: TrailMaterials): void {
        this.materials = materials
        const material = this.mesh.material as THREE.ShaderMaterial
        const source = this.isActive ? materials.active : materials.inactive
        material.uniforms.playerColor.value.copy(source.uniforms.playerColor.value)
    }

    /**
     * Make this segment inactive (finalize it)
     */
    finalize(): void {
        if (!this.isActive) return

        // Mark as inactive
        this.isActive = false

        // Change material to cloned inactive material
        const oldMaterial = this.mesh.material
        this.mesh.material = this.materials.inactive.clone()

        // Dispose the old material (it was a clone)
        if (oldMaterial instanceof THREE.Material) {
            oldMaterial.dispose()
        }

        // Make one final geometry update
        this.updateGeometry()
    }

    /**
     * Update the geometry to match current start and end points
     */
    private updateGeometry(): void {
        // Calculate length
        const length = this.startPoint.distanceTo(this.endPoint)

        // Only update if we have a valid length
        if (length > 0) {
            // Set scale to match length
            this.mesh.scale.x = length

            // Position at the midpoint between start and end
            const midpoint = new THREE.Vector3()
                .addVectors(this.startPoint, this.endPoint)
                .multiplyScalar(0.5)

            this.mesh.position.copy(midpoint)
            this.mesh.position.y = TRAIL_OFFSET_Y

            // Calculate orientation
            if (this.direction.length() > 0) {
                // Create a quaternion that rotates from the default plane orientation to our desired direction
                // The default orientation of a PlaneGeometry is facing the z-axis

                // 1. Get direction from start to end
                const segmentDir = new THREE.Vector3().subVectors(this.endPoint, this.startPoint).normalize();

                // 2. Create a rotation that aligns the default z-direction with our segment direction
                this.mesh.lookAt(this.mesh.position.clone().add(segmentDir));

                // 3. Add 90 degrees Y rotation to make the plane perpendicular to movement
                this.mesh.rotateY(Math.PI / 2);
            }

            // Update material uniforms
            const material = this.mesh.material as THREE.ShaderMaterial
            if (material.uniforms && material.uniforms.trailLength) {
                material.uniforms.trailLength.value = length
            }
        }
    }

    /**
     * Dispose of this segment's resources
     */
    dispose(scene: THREE.Scene): void {
        scene.remove(this.mesh)

        // Dispose geometry (unique to this segment)
        if (this.geometry) {
            this.geometry.dispose()
        }

        // Dispose material (it's a clone, so safe to dispose)
        if (this.mesh.material instanceof THREE.Material) {
            this.mesh.material.dispose()
        }
    }
}

/**
 * Trail Manager to handle all trail segments
 */
export class TrailManager {
    segments: TrailSegment[] = []
    activeSegment: TrailSegment | null = null
    scene: THREE.Scene
    private segmentCount = 0
    private materials: TrailMaterials
    private isLocal: boolean

    // Without a color, the shared cached materials are used (local player)
    constructor(scene: THREE.Scene, color?: number) {
        this.scene = scene
        this.isLocal = color === undefined
        this.materials = color === undefined
            ? initTrailMaterials(new THREE.Color(DEFAULT_TRAIL_COLOR))
            : buildTrailMaterials(new THREE.Color(color))
    }

    /**
     * Change the trail color (existing segments included)
     */
    setColor(color: number): void {
        const previous = this.materials
        this.materials = buildTrailMaterials(new THREE.Color(color))
        this.segments.forEach(segment => segment.setMaterials(this.materials))
        if (previous !== trailMaterialsCache) disposeMaterials(previous)
    }

    /**
     * Trail corner points from oldest to newest (the last one is the active segment's end)
     */
    getPoints(): THREE.Vector3[] {
        if (this.segments.length === 0) return []
        return [this.segments[0].startPoint, ...this.segments.map(segment => segment.endPoint)]
    }

    /**
     * Start a new trail from the given position
     */
    startTrail(position: THREE.Vector3, direction: THREE.Vector3): void {
        // Finalize any existing active segment
        if (this.activeSegment) {
            this.activeSegment.extendEnd()
            this.activeSegment.finalize()
        }

        // Create a new segment
        this.activeSegment = new TrailSegment(this.scene, position, direction, this.materials)

        // Extend backwards slightly to ensure overlap
        this.activeSegment.extendStart()

        // Add to segment list
        this.segments.push(this.activeSegment)
        this.segmentCount++

        // Update memory manager
        if (this.isLocal) memoryManager.updateTrailSegmentCount(this.segmentCount)
    }

    /**
     * Update the active trail segment to the current position
     */
    updateTrail(position: THREE.Vector3): void {
        if (this.activeSegment) {
            this.activeSegment.update(position)
        }
    }

    /**
     * Create a turn in the trail (end current segment and start a new one)
     */
    createTurn(position: THREE.Vector3, newDirection: THREE.Vector3): void {
        // Extend and finalize the current segment
        if (this.activeSegment) {
            this.activeSegment.extendEnd()
            this.activeSegment.finalize()
        }

        // Start a new segment with the new direction
        this.activeSegment = new TrailSegment(this.scene, position, newDirection, this.materials)

        // Extend backwards to ensure overlap
        this.activeSegment.extendStart()

        // Add to segment list
        this.segments.push(this.activeSegment)
        this.segmentCount++

        // Update memory manager
        if (this.isLocal) memoryManager.updateTrailSegmentCount(this.segmentCount)
    }

    /**
     * Update all segments' animations
     */
    updateEffects(time: number): void {
        for (const segment of this.segments) {
            const material = segment.mesh.material as THREE.ShaderMaterial
            if (material.uniforms && material.uniforms.time) {
                material.uniforms.time.value = time
            }
        }
    }

    /**
     * Clear all trail segments
     */
    clearTrail(): void {
        console.log(`🗑️ Disposing ${this.segments.length} trail segments`)

        // Dispose of all segments
        for (const segment of this.segments) {
            segment.dispose(this.scene)
        }

        // Clear arrays
        this.segments = []
        this.activeSegment = null
        this.segmentCount = 0

        // Update memory manager
        if (this.isLocal) memoryManager.updateTrailSegmentCount(0)

        console.log('✅ Trail cleanup complete')
    }

    /**
     * Get all segment meshes for collision detection
     */
    getTrailMeshes(): THREE.Mesh[] {
        return this.segments.map(segment => segment.mesh)
    }

    /**
     * Get memory usage info for this trail manager
     */
    getMemoryInfo(): { segments: number, activeSegment: boolean } {
        return {
            segments: this.segments.length,
            activeSegment: this.activeSegment !== null
        }
    }

    /**
     * Dispose of the trail manager itself
     */
    dispose(): void {
        this.clearTrail()
        // The shared cache is kept for reuse; per-color materials are disposed
        if (this.materials !== trailMaterialsCache) disposeMaterials(this.materials)
        console.log('🗑️ Trail manager disposed')
    }
}

// Export a function to create a new trail manager
export const createTrailManager = (scene: THREE.Scene): TrailManager => {
    return new TrailManager(scene)
}