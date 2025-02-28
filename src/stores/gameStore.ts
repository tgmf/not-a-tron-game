// src/stores/gameStore.ts

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

interface PlayerPosition {
  x: number
  y: number
  z: number
}

export const useGameStore = defineStore('game', () => {
  // State
  const isPlaying = ref(false)
  const score = ref(0)
  const playerPosition = ref<PlayerPosition>({ x: 0, y: 0.5, z: 0 })
  const gameSpeed = ref(1)

  // Getters
  const isGameOver = computed(() => !isPlaying.value && score.value > 0)

  // Actions
  function startGame() {
    isPlaying.value = true
    score.value = 0
    playerPosition.value = { x: 0, y: 0.5, z: 0 }
  }

  function endGame() {
    isPlaying.value = false
  }

  function updatePlayerPosition(position: PlayerPosition) {
    playerPosition.value = position
  }

  function incrementScore(amount: number) {
    score.value += amount
  }

  function setGameSpeed(speed: number) {
    gameSpeed.value = speed
  }

  return {
    // State
    isPlaying,
    score,
    playerPosition,
    gameSpeed,
    // Getters
    isGameOver,
    // Actions
    startGame,
    endGame,
    updatePlayerPosition,
    incrementScore,
    setGameSpeed
  }
})
