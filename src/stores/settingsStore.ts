import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSettingsStore = defineStore('settings', () => {
    // State
    const gameSpeed = ref(1)
    const baseSpeed = ref(0.1)
    const maxSpeed = ref(10)
    const accelerationRate = ref(0.0025)

    // Actions
    function setGameSpeed(speed: number) {
        gameSpeed.value = speed
    }

    function resetSettings() {
        gameSpeed.value = 1
    }

    return {
        // State
        gameSpeed,
        baseSpeed,
        maxSpeed,
        accelerationRate,
        // Actions
        setGameSpeed,
        resetSettings
    }
})