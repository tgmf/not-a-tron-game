import * as THREE from 'three'
import type { CollisionResult } from './game.types'

// =============================================================================
// EVENT SYSTEM TYPES
// =============================================================================

export enum GameEvent {
    PLAYER_TURN = 'player_turn',
    PLAYER_MOVE = 'player_move',
    PLAYER_COLLISION = 'player_collision',
    GAME_START = 'game_start',
    GAME_END = 'game_end',
    SCORE_UPDATE = 'score_update'
}

export interface GameEventData {
    type: GameEvent
    payload?: any
}

// =============================================================================
// EVENT PAYLOAD INTERFACES
// =============================================================================

export interface PlayerTurnEventPayload {
    angle: number
}

export interface PlayerMoveEventPayload {
    isMoving: boolean
}

export interface PlayerCollisionEventPayload extends CollisionResult {
    // Extends CollisionResult with any additional collision data
}

export interface GameStartEventPayload {
    gridSize?: number
    scene?: THREE.Scene
}

export interface GameEndEventPayload {
    score: number
    maxSpeed: number
}

export interface ScoreUpdateEventPayload {
    currentScore: number
    increment: number
}

// =============================================================================
// EVENT LISTENER TYPES
// =============================================================================

export interface EventListener {
    (payload?: any): void
}

export interface EventListeners {
    [GameEvent.PLAYER_TURN]?: EventListener[]
    [GameEvent.PLAYER_MOVE]?: EventListener[]
    [GameEvent.PLAYER_COLLISION]?: EventListener[]
    [GameEvent.GAME_START]?: EventListener[]
    [GameEvent.GAME_END]?: EventListener[]
    [GameEvent.SCORE_UPDATE]?: EventListener[]
}

// =============================================================================
// EVENT STORE STATE
// =============================================================================

export interface EventStoreState {
    lastEvent: GameEventData | null
    listeners: EventListeners
}