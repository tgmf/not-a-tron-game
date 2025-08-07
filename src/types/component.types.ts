import { Ref, ComputedRef } from 'vue'
import { GameObjects, GameError } from './game.types'
import { GameStore, PlayerStore, SettingsStore, EventStore } from './store.types'

// =============================================================================
// COMPONENT PROPS & EMITS
// =============================================================================

// GameCanvas Component
export interface GameCanvasSetup {
    // Stores
    gameStore: GameStore
    playerStore: PlayerStore
    settingsStore: SettingsStore
    eventStore: EventStore

    // Scene objects
    sceneObjects: Ref<GameObjects | null>

    // Methods
    handleKeyInput: (event: KeyboardEvent) => void
    restartGame: () => void
}

export interface GameCanvasEmits {
    // Currently no emits, but ready for expansion
}

// ScoreDisplay Component
export interface ScoreDisplaySetup {
    formattedScore: ComputedRef<string>
}

export interface ScoreDisplayEmits {
    // No emits
}

// GameControls Component
export interface GameControlsSetup {
    gameStore: GameStore
    playerStore: PlayerStore
}

export interface GameControlsEmits {
    // No emits
}

// SettingsPanel Component
export interface SettingsPanelProps {
    // No props currently
}

export interface SettingsPanelSetup {
    showFPS: Ref<boolean>
    gameSpeed: ComputedRef<number>
    resetSettings: () => void
}

export interface SettingsPanelEmits {
    close: () => void
}

// =============================================================================
// COMPONENT STATE TYPES
// =============================================================================

export interface GameCanvasState {
    isInitialized: boolean
    lastTime: number
    animationFrameId: number | null
    error: GameError | null
}

export interface AppState {
    showSettings: boolean
}

// =============================================================================
// LIFECYCLE HOOK TYPES
// =============================================================================

export interface GameCanvasLifecycle {
    onMounted: () => void
    onUnmounted: () => void
    onBeforeUnmount?: () => void
}

// =============================================================================
// EVENT HANDLER TYPES
// =============================================================================

export interface GameCanvasHandlers {
    handleKeyInput: (event: KeyboardEvent) => void
    handleResize: () => void
    restartGame: () => void
    gameLoop: (time: number) => void
}

export interface SettingsPanelHandlers {
    resetSettings: () => void
    toggleSettings: () => void
    onClose: () => void
}

// =============================================================================
// COMPOSABLE TYPES
// =============================================================================

export interface UseGameCanvasReturn {
    // State
    sceneObjects: Ref<GameObjects | null>
    isInitialized: Ref<boolean>
    error: Ref<GameError | null>

    // Handlers
    handleKeyInput: (event: KeyboardEvent) => void
    restartGame: () => void

    // Lifecycle
    initialize: () => Promise<void>
    cleanup: () => void
}

export interface UseGameLoopReturn {
    // State
    isRunning: Ref<boolean>
    fps: Ref<number>
    frameTime: Ref<number>

    // Methods
    start: () => void
    stop: () => void
    pause: () => void
    resume: () => void
}

export interface UseKeyboardReturn {
    // State
    pressedKeys: Ref<Set<string>>

    // Methods
    isKeyPressed: (key: string) => boolean
    onKeyDown: (callback: (event: KeyboardEvent) => void) => void
    onKeyUp: (callback: (event: KeyboardEvent) => void) => void
}

// =============================================================================
// TEMPLATE REF TYPES
// =============================================================================

export interface GameCanvasRefs {
    gameCanvas: Ref<HTMLDivElement | null>
}

export interface SettingsPanelRefs {
    settingsPanel: Ref<HTMLDivElement | null>
    speedSlider: Ref<HTMLInputElement | null>
    fpsCheckbox: Ref<HTMLInputElement | null>
}

// =============================================================================
// COMPONENT OPTIONS TYPES
// =============================================================================

export interface GameCanvasOptions {
    name: 'GameCanvas'
    components?: Record<string, any>
    setup: () => GameCanvasSetup
    emits?: GameCanvasEmits
}

export interface ScoreDisplayOptions {
    name: 'ScoreDisplay'
    setup: () => ScoreDisplaySetup
    emits?: ScoreDisplayEmits
}

export interface GameControlsOptions {
    name: 'GameControls'
    setup: () => GameControlsSetup
    emits?: GameControlsEmits
}

export interface SettingsPanelOptions {
    name: 'SettingsPanel'
    props?: SettingsPanelProps
    setup: () => SettingsPanelSetup
    emits: SettingsPanelEmits
}