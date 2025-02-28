import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as THREE from 'three'

// Define types explicitly
interface PlayerPosition {
  x: number
  y: number
  z: number
}

interface SceneObjects {
  trailSegments: THREE.Mesh[];
  walls: THREE.Object3D[];
  activeTrailSegment: THREE.Mesh | null;
  scoreIndicator: THREE.Sprite | null;
  opponentTrailSegments?: THREE.Mesh[];
  speedLines?: THREE.LineSegments;
  scene?: THREE.Scene;
  camera?: THREE.PerspectiveCamera;
  renderer?: THREE.WebGLRenderer;
}

// Define the store's state interface
interface GameState {
  isPlaying: boolean;
  isMoving: boolean;
  score: number;
  gameOver: boolean;
  playerPosition: PlayerPosition;
  playerDirection: THREE.Vector3;
  playerQuaternion: THREE.Quaternion;
  baseSpeed: number;
  maxSpeed: number;
  currentSpeed: number;
  isAccelerating: boolean;
  trailPositions: PlayerPosition[];
  sceneObjects: SceneObjects;
}

export const useGameStore = defineStore('game', () => {
  // State with explicit typing
  const isPlaying = ref<boolean>(false)
  const isMoving = ref<boolean>(false)
  const score = ref<number>(0)
  const gameOver = ref<boolean>(false)

  // Player state
  const playerPosition = ref<PlayerPosition>({ x: 0, y: 0.5, z: 0 })
  const playerDirection = ref<THREE.Vector3>(new THREE.Vector3(0, 0, 1))
  const playerQuaternion = ref<THREE.Quaternion>(new THREE.Quaternion())

  // Speed settings
  const baseSpeed = 0.1
  const maxSpeed = 10
  const currentSpeed = ref<number>(baseSpeed)
  const isAccelerating = ref<boolean>(false)

  // Trail state
  const trailPositions = ref<PlayerPosition[]>([])

  // Scene references
  const sceneObjects = ref<SceneObjects>({
    trailSegments: [],
    walls: [],
    activeTrailSegment: null,
    scoreIndicator: null
  })

  // Getters
  const isGameOver = computed(() => gameOver.value)
  const currentScore = computed(() => Math.floor(score.value))

  // Actions
  function startGame() {
    isPlaying.value = true
    isMoving.value = false
    score.value = 0
    gameOver.value = false
    playerPosition.value = { x: 0, y: 0.5, z: 0 }
    playerDirection.value = new THREE.Vector3(0, 0, 1)
    currentSpeed.value = baseSpeed
    trailPositions.value = []
  }

  function endGame() {
    isPlaying.value = false
    isMoving.value = false
    gameOver.value = true
  }

  function toggleMovement() {
    isMoving.value = !isMoving.value
  }

  function updatePlayerPosition(position: PlayerPosition) {
    playerPosition.value = position
  }

  function updatePlayerDirection(direction: THREE.Vector3) {
    playerDirection.value = direction.clone()
  }

  function updatePlayerQuaternion(quaternion: THREE.Quaternion) {
    playerQuaternion.value = quaternion.clone()
  }

  function incrementScore(amount: number) {
    score.value += amount
  }

  function setSpeed(speed: number) {
    currentSpeed.value = Math.max(baseSpeed, Math.min(maxSpeed, speed))
  }

  function addTrailPosition(position: PlayerPosition) {
    trailPositions.value.push({ ...position })
  }

  function setAccelerating(accelerating: boolean) {
    isAccelerating.value = accelerating
  }

  function resetGame() {
    startGame()
    sceneObjects.value = {
      trailSegments: [],
      walls: [],
      activeTrailSegment: null,
      scoreIndicator: null
    }
  }

  return {
    // State
    isPlaying,
    isMoving,
    score,
    gameOver,
    playerPosition,
    playerDirection,
    playerQuaternion,
    baseSpeed,
    maxSpeed,
    currentSpeed,
    isAccelerating,
    trailPositions,
    sceneObjects,

    // Getters
    isGameOver,
    currentScore,

    // Actions
    startGame,
    endGame,
    toggleMovement,
    updatePlayerPosition,
    updatePlayerDirection,
    updatePlayerQuaternion,
    incrementScore,
    setSpeed,
    addTrailPosition,
    setAccelerating,
    resetGame
  }
})