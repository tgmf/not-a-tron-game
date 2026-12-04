// src/stores/playerStore.ts
import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import * as THREE from 'three'
import { useSettingsStore } from './settingsStore'

export const usePlayerStore = defineStore('player', () => {
    // Get settings store for default values
    const settingsStore = useSettingsStore()

    // State
    // Shallow: a Vector3 must not be wrapped in a deep reactive proxy (replaced, never mutated)
    const direction = shallowRef(new THREE.Vector3(0, 0, 1))
    const isMoving = ref(false)
    const currentSpeed = ref(settingsStore.baseSpeed)
    const maxSpeed = ref(settingsStore.baseSpeed) // Track maximum speed achieved

    // Actions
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
        direction.value = new THREE.Vector3(0, 0, 1)
        isMoving.value = false
        currentSpeed.value = settingsStore.baseSpeed
        maxSpeed.value = settingsStore.baseSpeed // Reset max speed
    }

    return {
        // State
        direction,
        isMoving,
        currentSpeed,
        maxSpeed,
        // Actions
        updateDirection,
        setMoving,
        setSpeed,
        resetPlayer
    }
})