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
    }

    function resetPlayer() {
        position.value = { x: 0, y: 0.5, z: 0 }
        direction.value = new THREE.Vector3(0, 0, 1)
        isMoving.value = false
        currentSpeed.value = settingsStore.baseSpeed
    }

    return {
        // State
        position,
        direction,
        isMoving,
        currentSpeed,
        // Actions
        updatePosition,
        updateDirection,
        setMoving,
        setSpeed,
        resetPlayer
    }
})