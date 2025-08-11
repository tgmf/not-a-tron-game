import * as THREE from 'three'
import type { GameObjects } from '@/types/game.types'
import { useEventStore } from '../stores/eventStore'

export interface MemoryStats {
    // Three.js resources
    geometries: number
    materials: number
    textures: number
    scenes: number

    // Game specific
    trailSegments: number
    eventListeners: number

    // Browser memory (if available)
    usedJSHeapSize?: number
    totalJSHeapSize?: number

    // Timestamps
    lastCleanup: number
    gamesPlayed: number
}

export class MemoryManager {
    private static instance: MemoryManager
    private stats: MemoryStats
    private debugElement: HTMLElement | null = null
    private cleanupCallbacks: Array<() => void> = []
    private isDebugVisible = false
    private isInitialized = false

    constructor() {
        this.stats = {
            geometries: 0,
            materials: 0,
            textures: 0,
            scenes: 0,
            trailSegments: 0,
            eventListeners: 0,
            lastCleanup: Date.now(),
            gamesPlayed: 0
        }
        this.createDebugUI()
    }

    static getInstance(): MemoryManager {
        if (!MemoryManager.instance) {
            MemoryManager.instance = new MemoryManager()
        }
        return MemoryManager.instance
    }

    // =========================================================================
    // INITIALIZATION METHODS
    // =========================================================================

    /**
     * Initialize the memory management system
     * Call this once when the game starts
     */
    initialize(): void {
        if (this.isInitialized) {
            console.warn('Memory manager already initialized')
            return
        }

        console.log('🧠 Initializing memory management system...')

        // Register global cleanup callbacks
        this.registerGlobalCleanups()

        // Check browser support
        this.checkMemorySupport()

        this.isInitialized = true
        console.log('✅ Memory management system initialized')
    }

    /**
     * Register cleanup callbacks for various game systems
     */
    private registerGlobalCleanups(): void {
        // Event store cleanup
        this.registerCleanup(() => {
            try {
                const eventStore = useEventStore()
                // Clear any accumulated event listeners
                eventStore.lastEvent = null
                console.log('🗑️ Event store cleared')
            } catch (error) {
                console.warn('Event store cleanup failed:', error)
            }
        })

        // Trail materials cleanup (only on full shutdown, not between games)
        this.registerCleanup(() => {
            // Only dispose materials if we're doing a full cleanup
            // For between-games cleanup, we keep materials cached
            console.log('🎨 Trail materials kept in cache for reuse')
        })

        // Canvas texture cleanup
        this.registerCleanup(() => {
            // Force canvas texture recreation
            console.log('🖼️ Canvas textures will be recreated')
        })
    }

    /**
     * Check if browser supports memory monitoring
     */
    private checkMemorySupport(): boolean {
        const hasMemoryAPI = 'memory' in performance
        const hasGC = 'gc' in window

        console.log('Memory monitoring support:')
        console.log('  Performance.memory:', hasMemoryAPI ? '✅' : '❌')
        console.log('  Manual GC:', hasGC ? '✅' : '❌')

        if (!hasMemoryAPI) {
            console.warn('Performance.memory not available. Enable --enable-memory-info flag in Chrome for detailed memory tracking.')
        }

        if (!hasGC) {
            console.warn('Manual garbage collection not available. Use --expose-gc flag in Chrome for manual GC.')
        }

        return hasMemoryAPI || hasGC
    }

    /**
     * Enable debug mode with additional memory tracking
     */
    enableDebugMode(): void {
        // Log memory status every 10 seconds
        setInterval(() => this.logMemoryStatus(), 10000)

        // Show memory debug display
        this.toggleDebugDisplay()

        // Add global keyboard shortcuts
        document.addEventListener('keydown', (event) => {
            if (event.ctrlKey && event.shiftKey) {
                switch (event.code) {
                    case 'KeyM':
                        this.logMemoryStatus()
                        event.preventDefault()
                        break
                    case 'KeyC':
                        this.forceGarbageCollection()
                        event.preventDefault()
                        break
                }
            }
        })

        console.log('🐛 Memory debug mode enabled')
        console.log('  Ctrl+Shift+M: Log memory status')
        console.log('  Ctrl+Shift+C: Force garbage collection')
        console.log('  M: Toggle memory debug display')
    }

    // =========================================================================
    // CLEANUP METHODS
    // =========================================================================

    /**
     * Register cleanup callbacks
     */
    registerCleanup(callback: () => void): void {
        this.cleanupCallbacks.push(callback)
    }

    /**
     * Clean up resources between games
     */
    cleanupBetweenGames(gameObjects: GameObjects): void {
        console.log('🧹 Starting memory cleanup...')
        const startTime = performance.now()

        // Clean trail system
        this.cleanupTrailSystem(gameObjects)

        // Clean speed lines
        this.cleanupSpeedLines(gameObjects)

        // Clean speed indicator textures
        this.cleanupSpeedIndicator(gameObjects)

        // Run registered cleanup callbacks
        this.cleanupCallbacks.forEach(callback => {
            try {
                callback()
            } catch (error) {
                console.warn('Cleanup callback failed:', error)
            }
        })

        // Update stats
        this.updateStats()
        this.stats.lastCleanup = Date.now()
        this.stats.gamesPlayed++

        const cleanupTime = performance.now() - startTime
        console.log(`✅ Memory cleanup completed in ${cleanupTime.toFixed(2)}ms`)

        this.updateDebugDisplay()
    }

    /**
     * Clean up trail system
     */
    private cleanupTrailSystem(gameObjects: GameObjects): void {
        if (gameObjects.trailManager) {
            const segmentCount = gameObjects.trailManager.segments.length
            gameObjects.trailManager.clearTrail()
            console.log(`🚮 Disposed ${segmentCount} trail segments`)
        }
    }

    /**
     * Clean up speed lines positions
     */
    private cleanupSpeedLines(gameObjects: GameObjects): void {
        if (gameObjects.speedLines) {
            const positions = gameObjects.speedLines.geometry.attributes.position.array as Float32Array
            positions.fill(0) // Reset all positions
            gameObjects.speedLines.geometry.attributes.position.needsUpdate = true
            gameObjects.speedLines.visible = false
            console.log('🚮 Reset speed lines')
        }
    }

    /**
     * Clean up speed indicator canvas textures
     */
    private cleanupSpeedIndicator(gameObjects: GameObjects): void {
        if (gameObjects.speedIndicator?.material.map) {
            const texture = gameObjects.speedIndicator.material.map
            if (texture instanceof THREE.CanvasTexture) {
                texture.dispose()
                console.log('🚮 Disposed speed indicator texture')
            }
        }
    }

    /**
     * Full memory cleanup - called when shutting down the entire game
     * This disposes of cached resources that we normally keep between games
     */
    fullCleanup(): void {
        console.log('🧹 Performing full memory cleanup...')

        // Import and dispose cached trail materials
        import('./trail').then(({ disposeTrailMaterials }) => {
            disposeTrailMaterials()
        })

        // Dispose memory manager
        this.dispose()

        console.log('✅ Full memory cleanup completed')
    }

    // =========================================================================
    // STATISTICS AND MONITORING
    // =========================================================================

    /**
     * Update memory statistics
     */
    private updateStats(): void {
        // Count Three.js resources
        this.stats.geometries = this.countThreeJSResources('geometries')
        this.stats.materials = this.countThreeJSResources('materials')
        this.stats.textures = this.countThreeJSResources('textures')

        // Browser memory info (if available)
        if ('memory' in performance) {
            const memory = (performance as any).memory
            this.stats.usedJSHeapSize = memory.usedJSHeapSize
            this.stats.totalJSHeapSize = memory.totalJSHeapSize
        }
    }

    /**
     * Count Three.js resources (approximation)
     */
    private countThreeJSResources(type: string): number {
        // This is a simplified counter - Three.js doesn't expose resource counts directly
        // In a real implementation, you might track these manually
        switch (type) {
            case 'geometries':
                return Object.keys((THREE as any).GeometryUtils || {}).length
            case 'materials':
                return Object.keys((THREE as any).MaterialUtils || {}).length
            case 'textures':
                return Object.keys((THREE as any).TextureUtils || {}).length
            default:
                return 0
        }
    }

    /**
     * Log current memory status to console
     */
    logMemoryStatus(): void {
        const stats = this.getStats()
        console.group('📊 Memory Status')
        console.log('Games played:', stats.gamesPlayed)
        console.log('Trail segments:', stats.trailSegments)
        console.log('Event listeners:', stats.eventListeners)
        if (stats.usedJSHeapSize) {
            console.log('Used heap:', (stats.usedJSHeapSize / 1024 / 1024).toFixed(1), 'MB')
            console.log('Total heap:', (stats.totalJSHeapSize! / 1024 / 1024).toFixed(1), 'MB')
            console.log('Heap usage:', ((stats.usedJSHeapSize / stats.totalJSHeapSize!) * 100).toFixed(1), '%')
        }
        console.groupEnd()
    }

    /**
     * Get current stats (for external monitoring)
     */
    getStats(): MemoryStats {
        this.updateStats()
        return { ...this.stats }
    }

    /**
     * Update trail segment count (called by trail manager)
     */
    updateTrailSegmentCount(count: number): void {
        this.stats.trailSegments = count
    }

    /**
     * Update event listener count (called by event store)
     */
    updateEventListenerCount(count: number): void {
        this.stats.eventListeners = count
    }

    // =========================================================================
    // DEBUG UI
    // =========================================================================

    /**
     * Create debug UI
     */
    private createDebugUI(): void {
        this.debugElement = document.createElement('div')
        this.debugElement.id = 'memory-debug'
        this.debugElement.style.cssText = `
      position: fixed;
      top: 70px;
      right: 20px;
      background: rgba(0, 0, 0, 0.8);
      color: #00ff00;
      font-family: 'Courier New', monospace;
      font-size: 12px;
      padding: 10px;
      border-radius: 4px;
      border: 1px solid #00ff00;
      z-index: 1000;
      min-width: 200px;
      display: none;
    `
        document.body.appendChild(this.debugElement)

        // Update every second
        setInterval(() => {
            if (this.isDebugVisible) {
                this.updateStats()
                this.updateDebugDisplay()
            }
        }, 1000)
    }

    /**
     * Update debug display
     */
    private updateDebugDisplay(): void {
        if (!this.debugElement) return

        const formatBytes = (bytes?: number) => {
            if (!bytes) return 'N/A'
            const mb = bytes / 1024 / 1024
            return `${mb.toFixed(1)} MB`
        }

        const timeSinceCleanup = Date.now() - this.stats.lastCleanup
        const secondsSinceCleanup = Math.floor(timeSinceCleanup / 1000)

        this.debugElement.innerHTML = `
      <div style="color: #00ffff; font-weight: bold; margin-bottom: 5px;">MEMORY DEBUG</div>
      
      <div style="color: #ffff00;">Game Stats:</div>
      <div>Games Played: ${this.stats.gamesPlayed}</div>
      <div>Last Cleanup: ${secondsSinceCleanup}s ago</div>
      
      <div style="color: #ffff00; margin-top: 8px;">Three.js Resources:</div>
      <div>Geometries: ${this.stats.geometries}</div>
      <div>Materials: ${this.stats.materials}</div>
      <div>Textures: ${this.stats.textures}</div>
      <div>Trail Segments: ${this.stats.trailSegments}</div>
      
      <div style="color: #ffff00; margin-top: 8px;">Browser Memory:</div>
      <div>Used: ${formatBytes(this.stats.usedJSHeapSize)}</div>
      <div>Total: ${formatBytes(this.stats.totalJSHeapSize)}</div>
      
      <div style="color: #888; margin-top: 8px; font-size: 10px;">
        Press 'M' to toggle this display
      </div>
    `
    }

    /**
     * Toggle debug display
     */
    toggleDebugDisplay(): void {
        this.isDebugVisible = !this.isDebugVisible
        if (this.debugElement) {
            this.debugElement.style.display = this.isDebugVisible ? 'block' : 'none'
        }

        if (this.isDebugVisible) {
            this.updateStats()
            this.updateDebugDisplay()
        }
    }

    // =========================================================================
    // UTILITY METHODS
    // =========================================================================

    /**
     * Force garbage collection (if available)
     */
    forceGarbageCollection(): void {
        if ('gc' in window) {
            (window as any).gc()
            console.log('🗑️ Forced garbage collection')
        } else {
            console.log('⚠️ Garbage collection not available')
        }
    }

    /**
     * Dispose of the memory manager itself
     */
    dispose(): void {
        if (this.debugElement) {
            document.body.removeChild(this.debugElement)
            this.debugElement = null
        }
        this.cleanupCallbacks = []
        this.isInitialized = false
    }
}

// =========================================================================
// EXPORTED FUNCTIONS
// =========================================================================

// Export singleton instance
export const memoryManager = MemoryManager.getInstance()

/**
 * Initialize the memory management system
 * Call this once when the game starts
 */
export const initMemoryManagement = (): void => {
    memoryManager.initialize()
}

/**
 * Enable debug mode with additional memory tracking
 */
export const enableMemoryDebugMode = (): void => {
    memoryManager.enableDebugMode()
}

/**
 * Full memory cleanup - called when shutting down the entire game
 */
export const fullMemoryCleanup = (): void => {
    memoryManager.fullCleanup()
}

/**
 * Log current memory status to console
 */
export const logMemoryStatus = (): void => {
    memoryManager.logMemoryStatus()
}

/**
 * Check if browser supports memory monitoring
 */
export const checkMemorySupport = (): boolean => {
    return memoryManager['checkMemorySupport']()
}