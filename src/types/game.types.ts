import * as THREE from 'three'
import Player from '@/game/player'
import { TrailManager, TrailSegment } from '@/game/trail'

// =============================================================================
// CORE GAME TYPES
// =============================================================================

export interface PlayerPosition {
    x: number
    y: number
    z: number
}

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

// =============================================================================
// COLLISION SYSTEM TYPES
// =============================================================================

export enum CollisionType {
    NONE = 'none',
    WALL = 'wall',
    TRAIL = 'trail',
    PLAYER = 'player'
}

export interface CollisionResult {
    collided: boolean
    type: CollisionType
    point?: THREE.Vector3
}

// =============================================================================
// TRAIL SYSTEM TYPES
// =============================================================================

export interface TrailMaterials {
    active: THREE.ShaderMaterial
    inactive: THREE.ShaderMaterial
    glow: THREE.ShaderMaterial
}

export interface TrailSegmentData {
    startPoint: THREE.Vector3
    endPoint: THREE.Vector3
    direction: THREE.Vector3
    isActive: boolean
    mesh: THREE.Mesh
}

// =============================================================================
// CAMERA SYSTEM TYPES
// =============================================================================

export interface CameraConfig {
    movingOffset: THREE.Vector3
    standingOffset: THREE.Vector3
    lerpFactor: number
    orbitRadius: number
    orbitSpeed: number
    orbitHeight: number
}

// =============================================================================
// UI TYPES
// =============================================================================

export interface SpeedIndicatorConfig {
    speed: number
    maxSpeed: number
    isMaxSpeed: boolean
}

export interface GameOverData {
    finalScore: number
    maxSpeedAchieved: number
    isNewHighScore: boolean
}

// =============================================================================
// GAME INITIALIZATION TYPES
// =============================================================================

export interface GameInitConfig {
    gridSize: number
    enableLighting: boolean
    cameraConfig: Partial<CameraConfig>
    playerColor: number
}

export interface InitializationResult {
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    player: Player
    speedLines: THREE.LineSegments
    trailManager: TrailManager
    walls: THREE.Object3D[]
    speedIndicator: THREE.Sprite | null
}

// =============================================================================
// MATERIAL SYSTEM TYPES
// =============================================================================

export interface ShaderUniforms {
    playerColor?: { value: THREE.Color }
    trailLength?: { value: number }
    time?: { value: number }
}

export interface WallMaterialConfig {
    bottomColor: THREE.Vector4
    topColor: THREE.Vector4
    transparent: boolean
    side: THREE.Side
}

// =============================================================================
// GAME LOGIC TYPES
// =============================================================================

export interface GameUpdateParams {
    player: Player
    sceneObjects: GameObjects
    deltaTime: number
}

export interface SpeedCalculation {
    currentSpeed: number
    isAccelerating: boolean
    isNearWallOrTrail: boolean
    speedMultiplier: number
}

export interface MovementState {
    position: THREE.Vector3
    direction: THREE.Vector3
    rotation: THREE.Euler
    speed: number
}

// =============================================================================
// INPUT HANDLING TYPES
// =============================================================================

export interface KeyboardInput {
    code: string
    key: string
    ctrlKey: boolean
    shiftKey: boolean
    altKey: boolean
}

export enum InputAction {
    TOGGLE_MOVEMENT = 'toggle_movement',
    TURN_LEFT = 'turn_left',
    TURN_RIGHT = 'turn_right',
    RESTART_GAME = 'restart_game',
    TOGGLE_SETTINGS = 'toggle_settings'
}

// =============================================================================
// EFFECT SYSTEM TYPES
// =============================================================================

export interface SpeedLinesConfig {
    count: number
    length: number
    spread: number
    opacity: number
    color: THREE.Color
}

export interface VisualEffectState {
    speedLines: {
        visible: boolean
        opacity: number
        positions: Float32Array
    }
    trailGlow: {
        intensity: number
        pulse: number
    }
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

export type Vector3Tuple = [number, number, number]
export type ColorTuple = [number, number, number]

export interface Bounds {
    min: THREE.Vector3
    max: THREE.Vector3
}

export interface GameBounds extends Bounds {
    center: THREE.Vector3
    size: THREE.Vector3
}

// =============================================================================
// FUNCTION SIGNATURE TYPES
// =============================================================================

export type GameUpdateFunction = (
    player: Player,
    sceneObjects: GameObjects,
    deltaTime: number
) => void

export type CameraUpdateFunction = (
    camera: THREE.PerspectiveCamera,
    player: THREE.Object3D,
    isMoving: boolean,
    immediate?: boolean
) => void

export type CollisionCheckFunction = (
    player: Player,
    walls: THREE.Object3D[],
    trailSegments: THREE.Mesh[],
    opponentPlayer?: Player,
    opponentTrailSegments?: THREE.Mesh[]
) => CollisionResult

export type KeyHandlerFunction = (
    event: KeyboardEvent,
    player: Player,
    sceneObjects: GameObjects
) => void

// =============================================================================
// ERROR TYPES
// =============================================================================

export interface GameError {
    code: string
    message: string
    details?: any
}

export enum GameErrorCode {
    INITIALIZATION_FAILED = 'INITIALIZATION_FAILED',
    PLAYER_LOAD_FAILED = 'PLAYER_LOAD_FAILED',
    TRAIL_CREATION_FAILED = 'TRAIL_CREATION_FAILED',
    COLLISION_DETECTION_FAILED = 'COLLISION_DETECTION_FAILED',
    RENDER_FAILED = 'RENDER_FAILED'
}

// =============================================================================
// PERFORMANCE MONITORING TYPES
// =============================================================================

export interface PerformanceMetrics {
    fps: number
    frameTime: number
    memoryUsage?: number
    triangleCount?: number
}

export interface GameStats {
    totalPlayTime: number
    gamesPlayed: number
    highScore: number
    averageScore: number
    totalDistance: number
}

// =============================================================================
// DEFAULT CONFIGURATION
// =============================================================================

export const DEFAULT_GAME_CONFIG: GameInitConfig = {
    gridSize: 50,
    enableLighting: true,
    cameraConfig: {},
    playerColor: 0x00ffff
}

export const DEFAULT_CAMERA_CONFIG: CameraConfig = {
    movingOffset: new THREE.Vector3(0.1, 5, -8),
    standingOffset: new THREE.Vector3(0, 2, 3),
    lerpFactor: 0.08,
    orbitRadius: 5,
    orbitSpeed: 0.001,
    orbitHeight: 4
}

// =============================================================================
// EXPORT CLASSES FOR CONVENIENCE
// =============================================================================

export {
    Player,
    TrailManager,
    TrailSegment
}