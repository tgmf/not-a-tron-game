// src/types/three.types.ts - Simplified compatible Three.js types

import * as THREE from 'three'

// =============================================================================
// THREE.JS MODULE AUGMENTATION (minimal)
// =============================================================================

declare module 'three' {
  // Extend Object3D with game-specific properties
  interface Object3D {
    gameId?: string
    isPlayer?: boolean
    isTrail?: boolean
    isWall?: boolean
  }

  // Extend Mesh with trail-specific properties
  interface Mesh {
    trailData?: {
      startPoint: THREE.Vector3
      endPoint: THREE.Vector3
      direction: THREE.Vector3
      isActive: boolean
      segmentId: string
    }
  }
}

// =============================================================================
// GAME-SPECIFIC UNIFORM INTERFACES
// =============================================================================

export interface WallUniforms extends Record<string, THREE.IUniform<any>> {
  bottomColor: THREE.IUniform<THREE.Vector4>
  topColor: THREE.IUniform<THREE.Vector4>
}

export interface TrailUniforms extends Record<string, THREE.IUniform<any>> {
  playerColor: THREE.IUniform<THREE.Color>
  trailLength: THREE.IUniform<number>
  time: THREE.IUniform<number>
}

export interface GlowUniforms extends Record<string, THREE.IUniform<any>> {
  playerColor: THREE.IUniform<THREE.Color>
  time: THREE.IUniform<number>
  intensity: THREE.IUniform<number>
}

// =============================================================================
// GAME-SPECIFIC MATERIAL INTERFACES
// =============================================================================

export interface WallShaderMaterial extends THREE.ShaderMaterial {
  uniforms: WallUniforms
}

export interface TrailShaderMaterial extends THREE.ShaderMaterial {
  uniforms: TrailUniforms
}

export interface GlowShaderMaterial extends THREE.ShaderMaterial {
  uniforms: GlowUniforms
}

// =============================================================================
// ENHANCED GEOMETRY TYPES
// =============================================================================

export interface EnhancedBoxGeometry extends THREE.BoxGeometry {
  gameType: 'player' | 'wall' | 'obstacle'
}

export interface EnhancedPlaneGeometry extends THREE.PlaneGeometry {
  trailSegment?: {
    id: string
    startPoint: THREE.Vector3
    endPoint: THREE.Vector3
    direction: THREE.Vector3
  }
}

// =============================================================================
// GAME-SPECIFIC THREE.JS INTERFACES
// =============================================================================

export interface GameScene extends THREE.Scene {
  gameObjects: {
    player?: THREE.Object3D
    walls: THREE.Object3D[]
    trails: THREE.Mesh[]
    effects: THREE.Object3D[]
  }

  addGameObject(object: THREE.Object3D, type: 'player' | 'wall' | 'trail' | 'effect'): void
  removeGameObject(object: THREE.Object3D): void
  getGameObjectsByType(type: 'player' | 'wall' | 'trail' | 'effect'): THREE.Object3D[]
}

export interface GameCamera extends THREE.PerspectiveCamera {
  target?: THREE.Object3D
  followOffset: THREE.Vector3
  orbitRadius: number
  orbitSpeed: number

  setTarget(target: THREE.Object3D): void
  updateFollow(immediate?: boolean): void
  startOrbit(): void
  stopOrbit(): void
}

export interface GameRenderer extends THREE.WebGLRenderer {
  gameSettings: {
    enableShadows: boolean
    enablePostProcessing: boolean
    pixelRatio: number
  }

  updateGameSettings(settings: Partial<GameRenderer['gameSettings']>): void
}

// =============================================================================
// TYPE GUARDS
// =============================================================================

export const isWallShaderMaterial = (material: THREE.Material): material is WallShaderMaterial => {
  return material instanceof THREE.ShaderMaterial &&
    'uniforms' in material &&
    material.uniforms &&
    'bottomColor' in material.uniforms &&
    'topColor' in material.uniforms
}

export const isTrailShaderMaterial = (material: THREE.Material): material is TrailShaderMaterial => {
  return material instanceof THREE.ShaderMaterial &&
    'uniforms' in material &&
    material.uniforms &&
    'playerColor' in material.uniforms &&
    'trailLength' in material.uniforms
}

export const isGlowShaderMaterial = (material: THREE.Material): material is GlowShaderMaterial => {
  return material instanceof THREE.ShaderMaterial &&
    'uniforms' in material &&
    material.uniforms &&
    'playerColor' in material.uniforms &&
    'intensity' in material.uniforms
}

// =============================================================================
// GEOMETRY FACTORY TYPES
// =============================================================================

export interface GeometryFactory {
  createPlayerGeometry(): THREE.BoxGeometry
  createWallGeometry(width: number, height: number): THREE.PlaneGeometry
  createTrailGeometry(length?: number): THREE.PlaneGeometry
  createSpeedLineGeometry(count: number): THREE.BufferGeometry
}

// =============================================================================
// MATERIAL FACTORY TYPES
// =============================================================================

export interface MaterialFactory {
  createWallMaterial(): WallShaderMaterial
  createTrailMaterials(playerColor: THREE.Color): {
    activeSegmentMaterial: TrailShaderMaterial
    inactiveSegmentMaterial: TrailShaderMaterial
    glowMaterial: GlowShaderMaterial
  }
  createPlayerMaterial(color: number): THREE.MeshPhongMaterial
  createSpeedLineMaterial(): THREE.LineBasicMaterial
}

// =============================================================================
// LIGHTING SYSTEM TYPES
// =============================================================================

export interface GameLighting {
  ambientLight: THREE.AmbientLight
  directionalLight: THREE.DirectionalLight
  playerLight?: THREE.PointLight

  setup(scene: THREE.Scene): void
  updatePlayerLight(playerPosition: THREE.Vector3): void
  dispose(): void
}

// =============================================================================
// TEXTURE TYPES
// =============================================================================

export interface SpeedIndicatorTexture extends THREE.CanvasTexture {
  updateSpeed(speed: number, maxSpeed: number, isMaxSpeed?: boolean): void
}

// =============================================================================
// ANIMATION TYPES
// =============================================================================

export interface GameAnimationMixer extends THREE.AnimationMixer {
  gameActions: Map<string, THREE.AnimationAction>

  addGameAction(name: string, action: THREE.AnimationAction): void
  playGameAction(name: string): void
  stopGameAction(name: string): void
  stopAllGameActions(): void
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

export type Vector3Array = [number, number, number]
export type Vector2Array = [number, number]
export type ColorArray = [number, number, number]
export type QuaternionArray = [number, number, number, number]

export interface BoundingBox {
  min: THREE.Vector3
  max: THREE.Vector3
  center: THREE.Vector3
  size: THREE.Vector3
}

export interface GameTransform {
  position: THREE.Vector3
  rotation: THREE.Euler
  scale: THREE.Vector3
  matrix: THREE.Matrix4
}

// =============================================================================
// SAFE UNIFORM UTILITIES
// =============================================================================

export const updateWallUniforms = (material: WallShaderMaterial, uniforms: Partial<{
  bottomColor: THREE.Vector4
  topColor: THREE.Vector4
}>): void => {
  if (uniforms.bottomColor) {
    material.uniforms.bottomColor.value = uniforms.bottomColor
  }
  if (uniforms.topColor) {
    material.uniforms.topColor.value = uniforms.topColor
  }
}

export const updateTrailUniforms = (material: TrailShaderMaterial, uniforms: Partial<{
  playerColor: THREE.Color
  trailLength: number
  time: number
}>): void => {
  if (uniforms.playerColor) {
    material.uniforms.playerColor.value = uniforms.playerColor
  }
  if (uniforms.trailLength !== undefined) {
    material.uniforms.trailLength.value = uniforms.trailLength
  }
  if (uniforms.time !== undefined) {
    material.uniforms.time.value = uniforms.time
  }
}

export const updateGlowUniforms = (material: GlowShaderMaterial, uniforms: Partial<{
  playerColor: THREE.Color
  time: number
  intensity: number
}>): void => {
  if (uniforms.playerColor) {
    material.uniforms.playerColor.value = uniforms.playerColor
  }
  if (uniforms.time !== undefined) {
    material.uniforms.time.value = uniforms.time
  }
  if (uniforms.intensity !== undefined) {
    material.uniforms.intensity.value = uniforms.intensity
  }
}

// =============================================================================
// PERFORMANCE MONITORING
// =============================================================================

export interface ThreePerformanceMonitor {
  triangleCount: number
  drawCalls: number
  geometryCount: number
  materialCount: number
  textureCount: number

  update(renderer: THREE.WebGLRenderer): void
  getStats(): {
    triangles: number
    drawCalls: number
    geometries: number
    materials: number
    textures: number
    memory: number
  }
}