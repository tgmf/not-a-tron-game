import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePlayerStore } from './playerStore'
import { useSettingsStore } from './settingsStore'
import * as THREE from 'three'

export const useGameStore = defineStore('game', () => {
  // State
  const isPlaying = ref(false)
  const score = ref(0)
  const highScore = ref(0)
  const gameTime = ref(0)

  // Get other stores
  const playerStore = usePlayerStore()
  const settingsStore = useSettingsStore()

  // Getters
  const isGameOver = computed(() => !isPlaying.value && score.value > 0)
  const playerDirection = computed(() => playerStore.direction)
  const currentScore = computed(() => score.value)

  // Actions
  function startGame() {
    isPlaying.value = true
    score.value = 0
    gameTime.value = 0
    playerStore.resetPlayer()
    settingsStore.resetSettings()
  }

  function endGame() {
    isPlaying.value = false
    playerStore.setMoving(false)

    // Update high score if needed
    if (score.value > highScore.value) {
      highScore.value = score.value
    }
  }

  function resetGame() {
    startGame()
  }

  function incrementScore(amount: number) {
    score.value += amount
  }

  function updateGameTime(delta: number) {
    if (isPlaying.value) {
      gameTime.value += delta
    }
  }

  return {
    // State
    isPlaying,
    score,
    highScore,
    gameTime,
    // Getters
    isGameOver,
    playerDirection,
    currentScore,
    // Actions
    startGame,
    endGame,
    resetGame,
    incrementScore,
    updateGameTime
  }
})