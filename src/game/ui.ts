// src/game/ui.ts
import * as THREE from 'three'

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

// Note: All game over overlay functionality has been removed
// The game over screen is now handled by the GameCanvas.vue component