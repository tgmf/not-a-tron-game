// Import enums for use in utility functions
import { CollisionType } from './game.types'
import { GameEvent } from './event.types'

import type {
    PlayerPosition,
    GameObjects,
    CollisionResult,
    GameInitConfig,
    PerformanceMetrics,
    GameError
} from './game.types'
import type {
    PlayerTurnEventPayload,
    PlayerMoveEventPayload,
    PlayerCollisionEventPayload,
    GameStartEventPayload,
    GameEndEventPayload,
    ScoreUpdateEventPayload
} from './event.types'
import type {
    GameStore,
    PlayerStore,
    SettingsStore,
    AllStores
} from './store.types'
import type {
    ThreePerformanceMonitor
} from './three.types'

// =============================================================================
// CORE GAME TYPES
// =============================================================================

// Export enums separately (they need to be available as values)
export { CollisionType } from './game.types'
export { GameEvent } from './event.types'

export type {
    // Core Game Objects
    PlayerPosition,
    GameObjects,

    // Class Exports
    Player,
    TrailManager,
    TrailSegment,

    // Collision System
    CollisionResult,

    // Trail System
    TrailMaterials,
    TrailSegmentData,

    // Camera System
    CameraConfig,

    // UI Types
    SpeedIndicatorConfig,
    GameOverData,

    // Game Initialization
    GameInitConfig,
    InitializationResult,

    // Material System
    ShaderUniforms,
    WallMaterialConfig,

    // Game Logic
    GameUpdateParams,
    SpeedCalculation,
    MovementState,

    // Input Handling
    KeyboardInput,
    InputAction,

    // Effect System
    SpeedLinesConfig,
    VisualEffectState,

    // Utility Types
    Vector3Tuple,
    ColorTuple,
    Bounds,
    GameBounds,

    // Function Signatures
    GameUpdateFunction,
    CameraUpdateFunction,
    CollisionCheckFunction,
    KeyHandlerFunction,

    // Error Types
    GameError,
    GameErrorCode,

    // Performance Types
    PerformanceMetrics,
    GameStats,

    // Default configs
    DEFAULT_GAME_CONFIG,
    DEFAULT_CAMERA_CONFIG
} from './game.types'

// =============================================================================
// EVENT SYSTEM TYPES
// =============================================================================

export type {
    // Event Core
    GameEventData,

    // Event Payloads
    PlayerTurnEventPayload,
    PlayerMoveEventPayload,
    PlayerCollisionEventPayload,
    GameStartEventPayload,
    GameEndEventPayload,
    ScoreUpdateEventPayload,

    // Event System
    EventListener,
    EventListeners,
    EventStoreState
} from './event.types'

// =============================================================================
// STORE TYPES
// =============================================================================

export type {
    // Individual Store Interfaces
    GameStore,
    PlayerStore,
    SettingsStore,
    EventStore,

    // Store Composition
    AllStores,
    StoreActions,
    StoreState
} from './store.types'

// =============================================================================
// COMPONENT TYPES
// =============================================================================

export type {
    // Component Setup Returns
    GameCanvasSetup,
    ScoreDisplaySetup,
    GameControlsSetup,
    SettingsPanelSetup,

    // Component Props & Emits
    SettingsPanelProps,
    GameCanvasEmits,
    ScoreDisplayEmits,
    GameControlsEmits,
    SettingsPanelEmits,

    // Component State
    GameCanvasState,
    AppState,

    // Component Lifecycle
    GameCanvasLifecycle,

    // Component Handlers
    GameCanvasHandlers,
    SettingsPanelHandlers,

    // Composables
    UseGameCanvasReturn,
    UseGameLoopReturn,
    UseKeyboardReturn,

    // Template Refs
    GameCanvasRefs,
    SettingsPanelRefs,

    // Component Options
    GameCanvasOptions,
    ScoreDisplayOptions,
    GameControlsOptions,
    SettingsPanelOptions
} from './component.types'

// =============================================================================
// THREE.JS TYPES
// =============================================================================

export type {
    // Shader Uniforms
    WallUniforms,
    TrailUniforms,
    GlowUniforms,

    // Shader Materials
    WallShaderMaterial,
    TrailShaderMaterial,
    GlowShaderMaterial,

    // Enhanced Geometries
    EnhancedBoxGeometry,
    EnhancedPlaneGeometry,

    // Game-Specific Three.js Objects
    GameScene,
    GameCamera,
    GameRenderer,

    // Factory Interfaces
    GeometryFactory,
    MaterialFactory,

    // Lighting & Animation
    GameLighting,
    GameAnimationMixer,

    // Textures
    SpeedIndicatorTexture,

    // Utility Types
    Vector3Array,
    Vector2Array,
    ColorArray,
    QuaternionArray,
    BoundingBox,
    GameTransform,

    // Performance
    ThreePerformanceMonitor
} from './three.types'

// =============================================================================
// THREE.JS UTILITY FUNCTIONS
// =============================================================================

export {
    isWallShaderMaterial,
    isTrailShaderMaterial,
    isGlowShaderMaterial,
    updateWallUniforms,
    updateTrailUniforms,
    updateGlowUniforms
} from './three.types'

// =============================================================================
// STANDARD TYPESCRIPT UTILITIES
// =============================================================================

export type Partial<T> = {
    [P in keyof T]?: T[P]
}

export type Required<T> = {
    [P in keyof T]-?: T[P]
}

export type Pick<T, K extends keyof T> = {
    [P in K]: T[P]
}

export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>

export type Parameters<T extends (...args: any) => any> =
    T extends (...args: infer P) => any ? P : never

export type ReturnType<T extends (...args: any) => any> =
    T extends (...args: any) => infer R ? R : any

// =============================================================================
// GAME-SPECIFIC UTILITY TYPES
// =============================================================================

// Extract store type from store factory
export type StoreType<T> = T extends () => infer R ? R : never

// Extract event payload type
export type EventPayload<T extends GameEvent> =
    T extends GameEvent.PLAYER_TURN ? PlayerTurnEventPayload :
    T extends GameEvent.PLAYER_MOVE ? PlayerMoveEventPayload :
    T extends GameEvent.PLAYER_COLLISION ? PlayerCollisionEventPayload :
    T extends GameEvent.GAME_START ? GameStartEventPayload :
    T extends GameEvent.GAME_END ? GameEndEventPayload :
    T extends GameEvent.SCORE_UPDATE ? ScoreUpdateEventPayload :
    any

// Extract component setup return type
export type SetupReturn<T> = T extends () => infer R ? R : never

// Make properties reactive (for Vue refs)
export type Reactive<T> = {
    [K in keyof T]: import('vue').Ref<T[K]>
}

// Make properties computed (for Vue computed)
export type Computed<T> = {
    [K in keyof T]: import('vue').ComputedRef<T[K]>
}

// =============================================================================
// VALIDATION & BRANDING TYPES
// =============================================================================

// Type guards for game objects
export type HasGameId<T> = T & { gameId: string }
export type IsPlayer<T> = T & { isPlayer: true }
export type IsTrail<T> = T & { isTrail: true }
export type IsWall<T> = T & { isWall: true }

// Branded types for ID safety
export type Brand<T, TBrand> = T & { __brand: TBrand }
export type PlayerId = Brand<string, 'PlayerId'>
export type GameSessionId = Brand<string, 'GameSessionId'>
export type TrailSegmentId = Brand<string, 'TrailSegmentId'>

// =============================================================================
// ASYNC & STATE MANAGEMENT TYPES
// =============================================================================

// Promise wrapper for async operations
export type AsyncResult<T> = Promise<{
    success: boolean
    data?: T
    error?: GameError
}>

// Loading state type
export type LoadingState<T> = {
    isLoading: boolean
    data: T | null
    error: GameError | null
}

// =============================================================================
// CONFIGURATION TYPES
// =============================================================================

// Deep partial for configuration objects
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

// Configuration with defaults
export type WithDefaults<T, D> = T & {
    [K in keyof D]: K extends keyof T ? T[K] : D[K]
}

// =============================================================================
// TYPE ASSERTION FUNCTIONS
// =============================================================================

// Type assertion for GameObjects
export const isGameObject = (obj: any): obj is GameObjects => {
    return obj &&
        obj.scene &&
        obj.camera &&
        obj.renderer &&
        obj.player &&
        obj.speedLines &&
        obj.trailManager &&
        Array.isArray(obj.walls)
}

// Type assertion for PlayerPosition
export const isPlayerPosition = (obj: any): obj is PlayerPosition => {
    return obj &&
        typeof obj.x === 'number' &&
        typeof obj.y === 'number' &&
        typeof obj.z === 'number'
}

// Type assertion for CollisionResult
export const isCollisionResult = (obj: any): obj is CollisionResult => {
    return obj &&
        typeof obj.collided === 'boolean' &&
        Object.values(CollisionType).includes(obj.type)
}

// Type assertion for GameEvent
export const isGameEvent = (event: string): event is GameEvent => {
    return Object.values(GameEvent).includes(event as GameEvent)
}

// Type assertion for valid game speed
export const isValidGameSpeed = (speed: any): speed is number => {
    return typeof speed === 'number' &&
        !isNaN(speed) &&
        speed > 0 &&
        speed <= 5
}

// Type assertion for valid player position
export const isValidPlayerPosition = (pos: any): pos is PlayerPosition => {
    return isPlayerPosition(pos) &&
        !isNaN(pos.x) &&
        !isNaN(pos.y) &&
        !isNaN(pos.z) &&
        isFinite(pos.x) &&
        isFinite(pos.y) &&
        isFinite(pos.z)
}

// =============================================================================
// EXTERNAL LIBRARY TYPE RE-EXPORTS
// =============================================================================

// Vue 3 Composition API types
export type {
    Ref,
    ComputedRef,
    WatchStopHandle,
    ComponentPublicInstance,
    VNode,
    PropType,
    ExtractPropTypes,
    DefineComponent
} from 'vue'

// Three.js commonly used types
export type {
    Vector3,
    Vector2,
    Euler,
    Quaternion,
    Matrix3,
    Matrix4,
    Color,
    Scene,
    Camera,
    PerspectiveCamera,
    OrthographicCamera,
    WebGLRenderer,
    Mesh,
    Material,
    MeshBasicMaterial,
    MeshPhongMaterial,
    ShaderMaterial,
    BufferGeometry,
    BoxGeometry,
    PlaneGeometry,
    SphereGeometry,
    Texture,
    CanvasTexture,
    Light,
    AmbientLight,
    DirectionalLight,
    PointLight,
    Object3D,
    Group,
    BufferAttribute,
    IUniform,
    Raycaster,
    Box3,
    Sphere
} from 'three'

// Pinia store types
export type {
    Store,
    StoreDefinition,
    PiniaPluginContext,
    DefineStoreOptions,
    StateTree,
    _GettersTree,
    _ActionsTree
} from 'pinia'

// =============================================================================
// COMMONLY USED TYPE COMBINATIONS
// =============================================================================

// Complete game state (useful for debugging/serialization)
export type CompleteGameState = {
    game: Pick<GameStore, 'isPlaying' | 'score' | 'highScore' | 'gameTime'>
    player: Pick<PlayerStore, 'position' | 'direction' | 'isMoving' | 'currentSpeed' | 'maxSpeed'>
    settings: Pick<SettingsStore, 'gameSpeed' | 'baseSpeed' | 'maxSpeed' | 'accelerationRate'>
}

// Game initialization bundle
export type GameInitBundle = {
    config: GameInitConfig
    objects: GameObjects
    stores: AllStores
}

// Event handler bundle for easier component setup
export type GameEventHandlers = {
    onPlayerTurn: (payload: PlayerTurnEventPayload) => void
    onPlayerMove: (payload: PlayerMoveEventPayload) => void
    onPlayerCollision: (payload: PlayerCollisionEventPayload) => void
    onGameStart: (payload: GameStartEventPayload) => void
    onGameEnd: (payload: GameEndEventPayload) => void
    onScoreUpdate: (payload: ScoreUpdateEventPayload) => void
}

// Material update bundle
export type MaterialUpdateBundle = {
    trail?: Partial<{ playerColor: import('three').Color; trailLength: number; time: number }>
    glow?: Partial<{ playerColor: import('three').Color; time: number; intensity: number }>
    wall?: Partial<{ bottomColor: import('three').Vector4; topColor: import('three').Vector4 }>
}

// Performance monitoring bundle
export type PerformanceBundle = {
    game: PerformanceMetrics
    three: Pick<ThreePerformanceMonitor, 'triangleCount' | 'drawCalls' | 'geometryCount'>
}

// =============================================================================
// TYPE DOCUMENTATION HELPERS
// =============================================================================

// JSDoc-style type information for better IDE tooltips
/**
 * Main game objects container that holds all Three.js scene elements
 * @example
 * ```typescript
 * const gameObjects: GameObjects = initThree()
 * if (gameObjects) {
 *   // Use gameObjects.scene, gameObjects.player, etc.
 * }
 * ```
 */
export type DocumentedGameObjects = GameObjects

/**
 * Player position in 3D space with x, y, z coordinates
 * @example
 * ```typescript
 * const position: PlayerPosition = { x: 0, y: 0.5, z: 0 }
 * player.updatePosition(position)
 * ```
 */
export type DocumentedPlayerPosition = PlayerPosition

/**
 * Type-safe event emission and handling
 * @example
 * ```typescript
 * eventStore.emit(GameEvent.PLAYER_TURN, { angle: Math.PI / 2 })
 * eventStore.on(GameEvent.GAME_END, (payload) => {
 *   console.log(`Game ended with score: ${payload.score}`)
 * })
 * ```
 */
export type DocumentedGameEvent = GameEvent