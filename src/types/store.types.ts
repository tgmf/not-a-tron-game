import * as THREE from 'three'
import type { PlayerPosition } from './game.types'
import type {
    GameEvent,
    GameEventData,
    PlayerTurnEventPayload,
    PlayerMoveEventPayload,
    GameStartEventPayload,
    GameEndEventPayload,
    ScoreUpdateEventPayload,
    EventListener
} from './event.types'

// =============================================================================
// GAME STORE TYPES
// =============================================================================

export interface GameStore {
    // State
    isPlaying: boolean
    score: number
    highScore: number
    gameTime: number

    // Getters
    readonly isGameOver: boolean
    readonly playerDirection: THREE.Vector3
    readonly currentScore: number

    // Actions
    startGame(): void
    endGame(): void
    resetGame(): void
    incrementScore(amount: number): void
    updateGameTime(delta: number): void
}

// =============================================================================
// PLAYER STORE TYPES
// =============================================================================

export interface PlayerStore {
    // State
    position: PlayerPosition
    direction: THREE.Vector3
    isMoving: boolean
    currentSpeed: number
    maxSpeed: number

    // Actions
    updatePosition(newPosition: PlayerPosition): void
    updateDirection(newDirection: THREE.Vector3): void
    setMoving(moving: boolean): void
    setSpeed(speed: number): void
    resetPlayer(): void
}

// =============================================================================
// SETTINGS STORE TYPES
// =============================================================================

export interface SettingsStore {
    // State
    gameSpeed: number
    baseSpeed: number
    maxSpeed: number
    accelerationRate: number

    // Actions
    setGameSpeed(speed: number): void
    resetSettings(): void
}

// =============================================================================
// EVENT STORE TYPES
// =============================================================================

export interface EventStore {
    // State
    lastEvent: GameEventData | null

    // Actions
    emit(type: GameEvent.PLAYER_TURN, payload: PlayerTurnEventPayload): void
    emit(type: GameEvent.PLAYER_MOVE, payload: PlayerMoveEventPayload): void
    emit(type: GameEvent.GAME_START, payload: GameStartEventPayload): void
    emit(type: GameEvent.GAME_END, payload: GameEndEventPayload): void
    emit(type: GameEvent.SCORE_UPDATE, payload: ScoreUpdateEventPayload): void
    emit(type: GameEvent, payload?: any): void

    on(type: GameEvent, callback: EventListener): void
    off(type: GameEvent, callback: EventListener): void
}

// =============================================================================
// STORE COMPOSITION TYPES
// =============================================================================

export interface AllStores {
    gameStore: GameStore
    playerStore: PlayerStore
    settingsStore: SettingsStore
    eventStore: EventStore
}

// Type helpers for store usage
export type StoreActions<T> = {
    [K in keyof T]: T[K] extends (...args: any[]) => any ? T[K] : never
}

export type StoreState<T> = {
    [K in keyof T]: T[K] extends (...args: any[]) => any ? never : T[K]
}