import Player from '@/game/player';
import * as THREE from 'three';
import { TrailManager, TrailSegment } from '@/game/trail'

// ===== CORE GAME TYPES =====

export interface GameObjects {
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    player: Player
    speedLines: THREE.LineSegments
    trailManager: TrailManager
    walls: THREE.Object3D[]
    speedIndicator: THREE.Sprite | null
}

export interface GameState {
    isPlaying: boolean
    isPaused: boolean
    score: number
    highScore: number
    gameTime: number
}

export interface PlayerState {
    position: Vector3Position
    direction: THREE.Vector3
    rotation: THREE.Euler
    isMoving: boolean
    currentSpeed: number
    maxSpeed: number
    baseSpeed: number
}

// ===== POSITION & MOVEMENT TYPES =====

export interface Vector3Position {
    x: number
    y: number
    z: number
}

export interface Vector2Position {
    x: number
    y: number
}

export interface MovementData {
    position: Vector3Position
    direction: THREE.Vector3
    speed: number
    deltaTime: number
}

export interface TurnData {
    angle: number
    position: Vector3Position
    newDirection: THREE.Vector3
    timestamp: number
}

// ===== COLLISION TYPES =====

export enum CollisionType {
    NONE = 'none',
    WALL = 'wall',
    TRAIL = 'trail',
    PLAYER = 'player',
    POWERUP = 'powerup',
    BOUNDARY = 'boundary'
}

export interface CollisionResult {
    collided: boolean
    type: CollisionType
    point?: THREE.Vector3
    object?: THREE.Object3D
    distance?: number
    normal?: THREE.Vector3
}

export interface ProximityResult {
    isNear: boolean
    distance: number
    nearestObject?: THREE.Object3D
    type: CollisionType
}

// ===== TRAIL TYPES =====

export interface TrailPoint {
    position: THREE.Vector3
    direction: THREE.Vector3
    timestamp: number
    segmentId: string
}

export interface TrailSegmentData {
    id: string
    startPoint: THREE.Vector3
    endPoint: THREE.Vector3
    direction: THREE.Vector3
    length: number
    isActive: boolean
    createdAt: number
}

export interface TrailMaterial {
    active: THREE.ShaderMaterial
    inactive: THREE.ShaderMaterial
    glow: THREE.ShaderMaterial
}

// ===== EVENT TYPES =====

export enum GameEventType {
    GAME_START = 'game_start',
    GAME_END = 'game_end',
    GAME_PAUSE = 'game_pause',
    GAME_RESUME = 'game_resume',
    PLAYER_MOVE = 'player_move',
    PLAYER_TURN = 'player_turn',
    PLAYER_COLLISION = 'player_collision',
    PLAYER_SPEED_CHANGE = 'player_speed_change',
    SCORE_UPDATE = 'score_update',
    POWERUP_COLLECTED = 'powerup_collected'
}

export interface GameEventData<T = any> {
    type: GameEventType
    payload: T
    timestamp: number
    playerId?: string
}

export interface PlayerMoveEvent {
    position: Vector3Position
    direction: THREE.Vector3
    speed: number
    isMoving: boolean
}

export interface PlayerTurnEvent {
    angle: number
    oldDirection: THREE.Vector3
    newDirection: THREE.Vector3
    position: Vector3Position
}

export interface CollisionEvent {
    result: CollisionResult
    playerPosition: Vector3Position
    gameTime: number
}

export interface ScoreUpdateEvent {
    oldScore: number
    newScore: number
    increment: number
    reason: string
}

// ===== CAMERA TYPES =====

export interface CameraState {
    position: THREE.Vector3
    target: THREE.Vector3
    mode: CameraMode
    orbitAngle: number
    distance: number
}

export enum CameraMode {
    FOLLOWING = 'following',
    ORBITING = 'orbiting',
    FIXED = 'fixed',
    FREE = 'free'
}

export interface CameraSettings {
    movingOffset: THREE.Vector3
    standingOffset: THREE.Vector3
    lerpFactor: number
    orbitRadius: number
    orbitSpeed: number
    orbitHeight: number
}

// ===== SETTINGS TYPES =====

export interface GameSettings {
    gameSpeed: number
    baseSpeed: number
    maxSpeed: number
    accelerationRate: number
    turnSpeed: number
    cameraSettings: CameraSettings
    graphics: GraphicsSettings
    controls: ControlSettings
}

export interface GraphicsSettings {
    antialiasing: boolean
    shadowsEnabled: boolean
    postProcessing: boolean
    particleEffects: boolean
    trailQuality: 'low' | 'medium' | 'high'
    renderDistance: number
}

export interface ControlSettings {
    turnLeft: string[]
    turnRight: string[]
    pause: string[]
}

// ===== UI TYPES =====

export interface UIState {
    showScore: boolean
    showControls: boolean
    showSettings: boolean
    showFPS: boolean
    gameOverVisible: boolean
}

export interface ScoreDisplayData {
    current: number
    high: number
    formatted: string
    isNewHigh: boolean
}

export interface SpeedIndicatorData {
    currentSpeed: number
    maxSpeed: number
    percentage: number
    displayText: string
    isMaxSpeed: boolean
}

// ===== MATERIAL TYPES =====

export interface MaterialUniforms {
    playerColor?: { value: THREE.Color }
    trailLength?: { value: number }
    time?: { value: number }
    opacity?: { value: number }
    [key: string]: { value: any } | undefined
}

export interface ShaderMaterialConfig {
    uniforms: MaterialUniforms
    vertexShader: string
    fragmentShader: string
    transparent?: boolean
    side?: THREE.Side
    blending?: THREE.Blending
}

// ===== GEOMETRY TYPES =====

export interface GeometryData {
    vertices: Float32Array
    indices?: Uint16Array | Uint32Array
    normals?: Float32Array
    uvs?: Float32Array
    colors?: Float32Array
}

export interface WallData {
    position: Vector3Position
    rotation: THREE.Euler
    dimensions: Vector3Position
    material: THREE.Material
}

// ===== ANIMATION TYPES =====

export interface AnimationState {
    isPlaying: boolean
    currentTime: number
    duration: number
    loop: boolean
    speed: number
}

export interface EffectData {
    speedLines: {
        visible: boolean
        opacity: number
        count: number
        length: number
    }
    trails: {
        segmentCount: number
        activeSegments: number
        totalLength: number
    }
    particles: {
        count: number
        systems: string[]
    }
}

// ===== PERFORMANCE TYPES =====

export interface PerformanceMetrics {
    fps: number
    frameTime: number
    drawCalls: number
    triangles: number
    memoryUsage: number
    renderTime: number
}

export interface OptimizationSettings {
    maxTrailSegments: number
    cullingDistance: number
    lodLevels: number
    frustumCulling: boolean
    occlusionCulling: boolean
}

// ===== MULTIPLAYER TYPES (for future use) =====

export interface PlayerData {
    id: string
    name: string
    color: THREE.Color
    position: Vector3Position
    direction: THREE.Vector3
    score: number
    isAlive: boolean
    trailSegments: TrailSegmentData[]
}

export interface GameRoom {
    id: string
    name: string
    players: PlayerData[]
    maxPlayers: number
    gameState: GameState
    settings: GameSettings
}

// ===== UTILITY TYPES =====

export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type Required<T, K extends keyof T> = T & {
    [P in K]-?: T[P]
}

export type Optional<T, K extends keyof T> = Omit<T, K> & {
    [P in K]?: T[P]
}

// ===== FUNCTION TYPES =====

export type EventListener<T = any> = (payload: T) => void

export type GameUpdateFunction = (
    player: Player,
    sceneObjects: GameObjects,
    deltaTime: number
) => void

export type CollisionCheckFunction = (
    playerObject: THREE.Object3D,
    obstacles: THREE.Object3D[]
) => CollisionResult

export type CameraUpdateFunction = (
    camera: THREE.PerspectiveCamera,
    player: THREE.Object3D,
    deltaTime: number
) => void

// ===== VALIDATION TYPES =====

export interface ValidationResult {
    isValid: boolean
    errors: string[]
    warnings: string[]
}

export interface GameObjectValidator {
    validatePlayer(player: Player): ValidationResult
    validateScene(scene: THREE.Scene): ValidationResult
    validateTrail(trail: TrailManager): ValidationResult
}

// ===== ERROR TYPES =====

export enum GameErrorType {
    INITIALIZATION_ERROR = 'initialization_error',
    RENDERING_ERROR = 'rendering_error',
    COLLISION_ERROR = 'collision_error',
    RESOURCE_LOADING_ERROR = 'resource_loading_error',
    NETWORK_ERROR = 'network_error',
    VALIDATION_ERROR = 'validation_error'
}

export interface GameError {
    type: GameErrorType
    message: string
    stack?: string
    timestamp: number
    context?: Record<string, any>
}

// ===== EXPORT ALL TYPES =====

export type {
    // Re-export for convenience
    Player,
    TrailManager,
    TrailSegment
}

// ===== DEFAULT VALUES =====

export const DEFAULT_GAME_SETTINGS: GameSettings = {
    gameSpeed: 1,
    baseSpeed: 0.1,
    maxSpeed: 1,
    accelerationRate: 0.0025,
    turnSpeed: Math.PI / 2,
    cameraSettings: {
        movingOffset: new THREE.Vector3(0.1, 5, -8),
        standingOffset: new THREE.Vector3(0, 2, 3),
        lerpFactor: 0.08,
        orbitRadius: 5,
        orbitSpeed: 0.001,
        orbitHeight: 4
    },
    graphics: {
        antialiasing: true,
        shadowsEnabled: true,
        postProcessing: false,
        particleEffects: true,
        trailQuality: 'medium',
        renderDistance: 100
    },
    controls: {
        turnLeft: ['ArrowLeft', 'KeyA'],
        turnRight: ['ArrowRight', 'KeyD'],
        pause: ['Space', 'KeyP']
    }
}

export const DEFAULT_PLAYER_STATE: PlayerState = {
    position: { x: 0, y: 0.5, z: 0 },
    direction: new THREE.Vector3(0, 0, 1),
    rotation: new THREE.Euler(0, 0, 0),
    isMoving: false,
    currentSpeed: 0.1,
    maxSpeed: 0.1,
    baseSpeed: 0.1,
}