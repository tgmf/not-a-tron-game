import Player from '@/game/player';
import { TrailManager } from '@/game/trail';
import * as THREE from 'three';

export interface GameObjects {
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    player: Player
    speedLines: THREE.LineSegments
    trailManager: TrailManager
    walls: THREE.Object3D[]
    speedIndicator: THREE.Sprite | null
}