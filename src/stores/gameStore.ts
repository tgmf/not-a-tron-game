import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePlayerStore } from './playerStore'

// High score and player name are kept in the browser between visits
const HIGH_SCORE_KEY = 'notatron.highScore'
const PLAYER_NAME_KEY = 'notatron.playerName'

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

const loadPlayerName = (): string => {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

const savePlayerName = (value: string) => {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, value)
  } catch {
    // storage unavailable: the name just won't persist
  }
}

export const useGameStore = defineStore('game', () => {
  // State
  const isPlaying = ref(false)
  const score = ref(0)
  const highScore = ref(loadHighScore())
  const gameTime = ref(0)
  const playerName = ref(loadPlayerName())
  // Shared top scores, sent by the multiplayer server (empty when offline)
  const leaderboard = ref<{ name: string; score: number }[]>([])
  // Players in the shared arena, us included (0 when offline)
  const onlineCount = ref(0)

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

  function setPlayerName(name: string) {
    playerName.value = name.trim()
    savePlayerName(playerName.value)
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
    playerName,
    leaderboard,
    onlineCount,
    // Getters
    isGameOver,
    playerDirection,
    currentScore,
    // Actions
    startGame,
    endGame,
    resetGame,
    setPlayerName,
    incrementScore,
    updateGameTime
  }
})