import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSettingsStore = defineStore('settings', () => {
    // State
    const baseSpeed = ref(0.15)
    const maxSpeed = ref(1)
    const accelerationRate = ref(0.0025)

    return {
        // State
        baseSpeed,
        maxSpeed,
        accelerationRate
    }
})
