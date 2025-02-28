import * as THREE from 'three'
import { useGameStore } from '../stores/gameStore'

// Create the score indicator
export const createScoreIndicator = (scene: THREE.Scene): THREE.Sprite => {
  const texture = createScoreIndicatorTexture(0)
  const material = new THREE.SpriteMaterial({ map: texture })
  const scoreIndicator = new THREE.Sprite(material)
  scoreIndicator.scale.set(1, 1, 1)
  scene.add(scoreIndicator)
  return scoreIndicator
}

// Update the score indicator with a new score value
export const updateScoreIndicator = (score: number, scoreIndicator: THREE.Sprite) => {
  if (!scoreIndicator) return

  const texture = createScoreIndicatorTexture(score)
  scoreIndicator.material.map = texture
  scoreIndicator.material.needsUpdate = true
  if (scoreIndicator.material.map) {
    scoreIndicator.material.map.needsUpdate = true
  }
}

// Update the position of the score indicator to follow the player
export const updateScoreIndicatorPosition = (
  player: THREE.Object3D,
  scoreIndicator: THREE.Sprite
) => {
  if (!scoreIndicator || !player) return

  const offset = new THREE.Vector3(0, 2, 0)
  scoreIndicator.position.copy(player.position.clone().add(offset))
}

// Create a texture for the score indicator with the current score
const createScoreIndicatorTexture = (score: number): THREE.Texture => {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const context = canvas.getContext('2d')

  if (context) {
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = '#FFF'
    context.font = '24px Arial'
    context.fillText(score.toFixed(0), 10, 20)
  }

  const texture = new THREE.CanvasTexture(canvas)
  return texture
}

// Create a game overlay for menus, game over screen, etc.
export const createGameOverlay = () => {
  const gameStore = useGameStore()

  // Create overlay elements (will be implemented with HTML/CSS)
  const overlay = document.createElement('div')
  overlay.style.position = 'absolute'
  overlay.style.top = '0'
  overlay.style.left = '0'
  overlay.style.width = '100%'
  overlay.style.height = '100%'
  overlay.style.display = 'flex'
  overlay.style.flexDirection = 'column'
  overlay.style.justifyContent = 'center'
  overlay.style.alignItems = 'center'
  overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'
  overlay.style.color = 'white'
  overlay.style.fontFamily = 'Arial, sans-serif'
  overlay.style.fontSize = '24px'
  overlay.style.display = 'none'

  // Score display
  const scoreElement = document.createElement('div')
  scoreElement.id = 'score-display'
  scoreElement.textContent = `Score: ${gameStore.currentScore}`
  overlay.appendChild(scoreElement)

  // Restart button
  const restartButton = document.createElement('button')
  restartButton.textContent = 'Restart Game'
  restartButton.style.margin = '20px'
  restartButton.style.padding = '10px 20px'
  restartButton.style.fontSize = '18px'
  restartButton.style.cursor = 'pointer'
  restartButton.addEventListener('click', () => {
    gameStore.resetGame()
    hideGameOverlay()
  })
  overlay.appendChild(restartButton)

  // Add to DOM
  document.body.appendChild(overlay)

  return {
    showGameOverlay: () => {
      scoreElement.textContent = `Final Score: ${gameStore.currentScore}`
      overlay.style.display = 'flex'
    },
    hideGameOverlay: () => {
      overlay.style.display = 'none'
    },
    updateScore: (score: number) => {
      scoreElement.textContent = `Score: ${score}`
    }
  }
}

export const { showGameOverlay, hideGameOverlay, updateScore } = createGameOverlay()