// src/stores/playerStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as THREE from 'three'
import { useSettingsStore } from './settingsStore'

export interface PlayerPosition {
    x: number
    y: number
    z: number
}

export const usePlayerStore = defineStore('player', () => {
    // Get settings store for default values
    const settingsStore = useSettingsStore()

    // State
    const position = ref<PlayerPosition>({ x: 0, y: 0.5, z: 0 })
    const direction = ref(new THREE.Vector3(0, 0, 1))
    const isMoving = ref(false)
    const currentSpeed = ref(settingsStore.baseSpeed)
    const maxSpeed = ref(settingsStore.baseSpeed) // Track maximum speed achieved

    // Actions
    function updatePosition(newPosition: PlayerPosition) {
        position.value = newPosition
    }

    function updateDirection(newDirection: THREE.Vector3) {
        direction.value = newDirection.clone()
    }

    function setMoving(moving: boolean) {
        isMoving.value = moving
    }

    function setSpeed(speed: number) {
        currentSpeed.value = speed

        // Update max speed if current speed is higher
        if (speed > maxSpeed.value) {
            maxSpeed.value = speed
        }
    }

    function resetPlayer() {
        position.value = { x: 0, y: 0.5, z: 0 }
        direction.value = new THREE.Vector3(0, 0, 1)
        isMoving.value = false
        currentSpeed.value = settingsStore.baseSpeed
        maxSpeed.value = settingsStore.baseSpeed // Reset max speed
    }

    return {
        // State
        position,
        direction,
        isMoving,
        currentSpeed,
        maxSpeed,
        // Actions
        updatePosition,
        updateDirection,
        setMoving,
        setSpeed,
        resetPlayer
    }
})