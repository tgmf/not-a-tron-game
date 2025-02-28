import { defineStore } from 'pinia'
import { ref } from 'vue'

// Define event types
export enum GameEvent {
    PLAYER_TURN = 'player_turn',
    PLAYER_MOVE = 'player_move',
    PLAYER_COLLISION = 'player_collision',
    GAME_START = 'game_start',
    GAME_END = 'game_end',
    SCORE_UPDATE = 'score_update'
}

interface GameEventData {
    type: GameEvent
    payload?: any
}

export const useEventStore = defineStore('events', () => {
    // Last emitted event
    const lastEvent = ref<GameEventData | null>(null)

    // Event listeners
    const listeners = ref<{ [key in GameEvent]?: ((payload?: any) => void)[] }>({})

    // Emit an event
    function emit(type: GameEvent, payload?: any) {
        lastEvent.value = { type, payload }

        // Call all registered listeners for this event
        if (listeners.value[type]) {
            listeners.value[type]?.forEach(listener => listener(payload))
        }
    }

    // Add a listener
    function on(type: GameEvent, callback: (payload?: any) => void) {
        if (!listeners.value[type]) {
            listeners.value[type] = []
        }
        listeners.value[type]?.push(callback)
    }

    // Remove a listener
    function off(type: GameEvent, callback: (payload?: any) => void) {
        if (listeners.value[type]) {
            listeners.value[type] = listeners.value[type]?.filter(
                listener => listener !== callback
            )
        }
    }

    return {
        lastEvent,
        emit,
        on,
        off
    }
})