import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePlayerStore } from './playerStore'
import { useSettingsStore } from './settingsStore'

export const useGameStore = defineStore('game', () => {
  // State
  const isPlaying = ref(false)
  const score = ref(0)

  // Get other stores
  const playerStore = usePlayerStore()
  const settingsStore = useSettingsStore()

  // Getters
  const isGameOver = computed(() => !isPlaying.value && score.value > 0)

  // Actions
  function startGame() {
    isPlaying.value = true
    score.value = 0
    playerStore.resetPlayer()
    settingsStore.resetSettings()
  }

  function endGame() {
    isPlaying.value = false
    playerStore.setMoving(false)
  }

  function incrementScore(amount: number) {
    score.value += amount
  }

  function addBonusPointsToOpponent() {
    // For multiplayer functionality
    console.log('Bonus points added to opponent')
  }

  return {
    // State
    isPlaying,
    score,
    // Getters
    isGameOver,
    // Actions
    startGame,
    endGame,
    incrementScore,
    addBonusPointsToOpponent
  }
})