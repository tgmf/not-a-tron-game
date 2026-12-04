import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePlayerStore } from './playerStore'

// High score is kept in the browser between visits
const HIGH_SCORE_KEY = 'notatron.highScore'

const loadHighScore = (): number => {
  try {
    return Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0
  } catch {
    return 0 // storage unavailable (e.g. blocked in private mode)
  }
}

const saveHighScore = (value: number) => {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(value))
  } catch {
    // storage unavailable: the high score just won't persist
  }
}

export const useGameStore = defineStore('game', () => {
  // State
  const isPlaying = ref(false)
  const score = ref(0)
  const highScore = ref(loadHighScore())
  const gameTime = ref(0)

  // Get other stores
  const playerStore = usePlayerStore()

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
  }

  function endGame() {
    isPlaying.value = false
    playerStore.setMoving(false)

    // Update high score if needed
    if (score.value > highScore.value) {
      highScore.value = score.value
      saveHighScore(highScore.value)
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