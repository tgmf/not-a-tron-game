import * as THREE from 'three'

export const createScoreIndicator = (scene: THREE.Scene) => {
  const texture = createScoreIndicatorTexture(0)
  const material = new THREE.SpriteMaterial({ map: texture })
  const scoreIndicator = new THREE.Sprite(material)
  scoreIndicator.scale.set(1, 1, 1)
  scene.add(scoreIndicator)
}

export const updateScoreIndicator = (score: number, scoreIndicator: THREE.Sprite) => {
  const texture = createScoreIndicatorTexture(score)
  scoreIndicator.material.map = texture
  scoreIndicator.material.map.needsUpdate = true
}

export const updateScoreIndicatorPosition = (
  player: THREE.Object3D,
  scoreIndicator: THREE.Sprite
) => {
  const offset = new THREE.Vector3(0, 2, 0)
  scoreIndicator.position.copy(player.position.clone().add(offset))
}

const createScoreIndicatorTexture = (score: number): THREE.Texture => {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const context = canvas.getContext('2d')
  context.fillStyle = '#FFF'
  context.font = '24px Arial'
  context.fillText(score.toFixed(0), 10, 20)

  const texture = new THREE.CanvasTexture(canvas)
  return texture
}

export const startScoreCounter = (isMoving: any, gameScore: any, currentSpeed: any) => {
  setInterval(() => {
    if (isMoving.value) {
      gameScore.value += currentSpeed.value * 100
      updateScoreIndicator(gameScore.value)
    }
  }, 10)
}
