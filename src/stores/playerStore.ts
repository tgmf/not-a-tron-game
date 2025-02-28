import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as THREE from 'three'

export interface PlayerPosition {
    x: number
    y: number
    z: number
}

export const usePlayerStore = defineStore('player', () => {
    // State
    const position = ref<PlayerPosition>({ x: 0, y: 0.5, z: 0 })
    const direction = ref(new THREE.Vector3(0, 0, 1))
    const isMoving = ref(false)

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

    function resetPlayer() {
        position.value = { x: 0, y: 0.5, z: 0 }
        direction.value = new THREE.Vector3(0, 0, 1)
        isMoving.value = false
    }

    return {
        // State
        position,
        direction,
        isMoving,
        // Actions
        updatePosition,
        updateDirection,
        setMoving,
        resetPlayer
    }
})