// src/game/gameInit.ts
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import Player from './player';
import { createWallMaterial } from '../materials/gameMaterials';
import { createScoreIndicator } from './ui';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { useEventStore, GameEvent } from '../stores/eventStore';

// Scene elements
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let player: Player;
let gridHelper: THREE.GridHelper;
let speedLines: THREE.LineSegments;
const trailSegments: THREE.Mesh[] = [];
let walls: THREE.Object3D[] = [];
let scoreIndicator: THREE.Sprite | null = null;

export const initThree = () => {
    const gameStore = useGameStore();
    const playerStore = usePlayerStore();
    const eventStore = useEventStore();

    // Initialize scene
    scene = new THREE.Scene();

    // Initialize camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

    // Initialize renderer
    renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('game-canvas')?.appendChild(renderer.domElement);

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xff4040);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xff4040, 0.5);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    // Create grid
    const gridSize = 50;
    gridHelper = new THREE.GridHelper(gridSize * 2, gridSize * 2, 0xaa77aa, 0xaa77aa);
    scene.add(gridHelper);

    // Create player
    player = new Player();
    scene.add(player.object);
    player.loadModel('/models/light_cycle.glb');

    // Create walls
    walls = createWalls(gridSize);
    walls.forEach(wall => scene.add(wall));

    // Create speed lines
    speedLines = createSpeedLines();
    scene.add(speedLines);

    // Create score indicator
    scoreIndicator = createScoreIndicator(scene);

    // Event: Game Start
    eventStore.emit(GameEvent.GAME_START, {
        gridSize,
        scene: scene
    });

    // Return objects that may be needed elsewhere
    return {
        scene,
        camera,
        renderer,
        player,
        speedLines,
        trailSegments,
        walls,
        scoreIndicator
    };
};

// Create walls for the game arena
const createWalls = (gridSize: number): THREE.Object3D[] => {
    const wallMaterial = createWallMaterial();
    const wallGeometry = new THREE.PlaneGeometry(gridSize * 2, 3);

    const walls = [
        new THREE.Object3D().add(new THREE.Mesh(wallGeometry, wallMaterial)),
        new THREE.Object3D().add(new THREE.Mesh(wallGeometry, wallMaterial)),
        new THREE.Object3D().add(new THREE.Mesh(wallGeometry, wallMaterial)),
        new THREE.Object3D().add(new THREE.Mesh(wallGeometry, wallMaterial))
    ];

    // Position the walls
    walls[0].rotateY(Math.PI / 2).position.set(-gridSize, 1.5, 0);
    walls[1].rotateY(-Math.PI / 2).position.set(gridSize, 1.5, 0);
    walls[2].position.set(0, 1.5, -gridSize);
    walls[3].rotateY(Math.PI).position.set(0, 1.5, gridSize);

    return walls;
};

// Create speed lines effect
const createSpeedLines = (): THREE.LineSegments => {
    const speedLineCount = 5;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(speedLineCount * 6);
    const material = new THREE.LineBasicMaterial({
        color: 0xffffff,
        linewidth: 8,
        transparent: true,
        opacity: 0.7
    });

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const speedLines = new THREE.LineSegments(geometry, material);
    speedLines.visible = false;

    return speedLines;
};

// Handle window resize
export const handleResize = () => {
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
};

// Animation loop
export const animate = () => {
    const playerStore = usePlayerStore();

    // Update player model position from player store
    if (player && playerStore.position) {
        player.object.position.set(
            playerStore.position.x,
            playerStore.position.y,
            playerStore.position.z
        );
    }

    // Render the scene
    if (scene && camera && renderer) {
        renderer.render(scene, camera);
    }

    // Request next frame
    requestAnimationFrame(animate);
};

// Return scene objects for use elsewhere
export const getSceneObjects = () => {
    return {
        scene,
        camera,
        renderer,
        player,
        speedLines,
        trailSegments,
        walls,
        scoreIndicator
    };
};