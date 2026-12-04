// src/game/ui.ts
import * as THREE from 'three'

// Create the speed indicator
export const createSpeedIndicator = (scene: THREE.Scene): THREE.Sprite => {
  const texture = createSpeedIndicatorTexture(0)
  const material = new THREE.SpriteMaterial({ map: texture })
  const speedIndicator = new THREE.Sprite(material)
  speedIndicator.scale.set(1, 1, 1)
  // Initially hide the speed indicator until player starts moving
  speedIndicator.visible = false
  scene.add(speedIndicator)
  return speedIndicator
}

// Update the speed indicator with a new speed value
export const updateSpeedIndicator = (
  speed: number,
  maxPossibleSpeed: number,
  speedIndicator: THREE.Sprite,
  isMaxSpeed: boolean = false
) => {
  if (!speedIndicator) return

  // Redraw into the existing canvas, and only when what it shows has changed
  const texture = speedIndicator.material.map
  if (texture instanceof THREE.CanvasTexture) {
    const shown = displayKey(speed, maxPossibleSpeed, isMaxSpeed)
    if (texture.userData.shown === shown) return
    texture.userData.shown = shown
    drawSpeedIndicator(texture.image as HTMLCanvasElement, speed, maxPossibleSpeed, isMaxSpeed)
    texture.needsUpdate = true
    return
  }

  speedIndicator.material.map = createSpeedIndicatorTexture(speed, maxPossibleSpeed, isMaxSpeed)
  speedIndicator.material.needsUpdate = true
}

// Update the position of the speed indicator to follow the player
export const updateSpeedIndicatorPosition = (
  player: THREE.Object3D,
  speedIndicator: THREE.Sprite
) => {
  if (!speedIndicator || !player) return

  speedIndicator.position.copy(player.position)
  speedIndicator.position.y += 2
}

// What the indicator displays: the speed text and the bar width in whole pixels
const displayKey = (speed: number, maxSpeed: number, isMaxSpeed: boolean) =>
  `${isMaxSpeed}|${(880 * speed).toFixed(0)}|${Math.round(100 * Math.min(speed / maxSpeed, 1))}`

// Create a texture for the speed indicator with the current speed
const createSpeedIndicatorTexture = (speed: number, maxSpeed: number = 10, isMaxSpeed: boolean = false): THREE.Texture => {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  drawSpeedIndicator(canvas, speed, maxSpeed, isMaxSpeed)
  return new THREE.CanvasTexture(canvas)
}

// Draw the speed indicator onto a canvas
const drawSpeedIndicator = (canvas: HTMLCanvasElement, speed: number, maxSpeed: number = 10, isMaxSpeed: boolean = false) => {
  const context = canvas.getContext('2d')

  if (context) {
    context.clearRect(0, 0, canvas.width, canvas.height)

    // Calculate speed percentage
    const speedPercentage = Math.min(speed / maxSpeed, 1)

    // Choose color based on speed
    const r = Math.floor(255 * speedPercentage)
    const g = Math.floor(255 * (1 - speedPercentage))
    const b = 255

    // Draw header text
    context.font = '14px Arial'
    context.fillStyle = 'white'
    context.fillText(isMaxSpeed ? 'MAX SPEED' : '', 10, 14)

    // Draw speed text
    context.font = '24px Arial'
    context.fillStyle = `rgb(${r}, ${g}, ${b})`
    context.fillText(`${(880 * speed).toFixed(0)}p/s`, 10, 40)

    // Draw speed bar
    context.fillRect(10, 50, Math.round(100 * speedPercentage), 10)

    // Draw speed bar outline
    context.strokeStyle = '#FFFFFF'
    context.strokeRect(10, 50, 100, 10)
  }
}

// Note: All game over overlay functionality has been removed
// The game over screen is now handled by the GameCanvas.vue component