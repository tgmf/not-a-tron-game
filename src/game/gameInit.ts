import * as THREE from 'three';
import Player, { BIKE_MODEL_PATH } from './player';
import { createWallMaterial } from '../materials/gameMaterials';
import { createSpeedIndicator } from './ui';
import { useEventStore, GameEvent } from '../stores/eventStore';
import { createTrailManager, TrailManager } from './trail';

// Scene elements
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let player: Player;
let gridHelper: THREE.GridHelper;
let speedLines: THREE.LineSegments;
let trailManager: TrailManager;
let walls: THREE.Object3D[] = [];
let speedIndicator: THREE.Sprite | null = null;

// Arena (walls sit at ±arenaHalfSize); in multiplayer it grows with the player count
const BASE_ARENA_HALF_SIZE = 50;
const ARENA_RESIZE_SPEED = 10; // units per second
let arenaHalfSize = BASE_ARENA_HALF_SIZE;
let arenaTargetHalfSize = BASE_ARENA_HALF_SIZE;
let gridHalfSize = 0;

export const initThree = () => {
    // Initialize scene
    scene = new THREE.Scene();

    // Initialize camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

    // Initialize renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('game-canvas')?.appendChild(renderer.domElement);

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xff4040, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    // Create grid
    const gridSize = BASE_ARENA_HALF_SIZE;
    rebuildGrid(gridSize);

    // Create player
    player = new Player();
    scene.add(player.object);
    player.loadModel(BIKE_MODEL_PATH);

    // Create walls
    walls = createWalls(gridSize);
    walls.forEach(wall => scene.add(wall));

    // Create speed lines
    speedLines = createSpeedLines();
    scene.add(speedLines);

    // Create score indicator
    speedIndicator = createSpeedIndicator(scene);

    // Initialize trail manager
    trailManager = createTrailManager(scene);

    // Get event store and emit game start event
    try {
        const eventStore = useEventStore();

        // Event: Game Start
        eventStore.emit(GameEvent.GAME_START, {
            gridSize,
            scene: scene
        });
    } catch (error) {
        console.warn("Event store not available yet, game start event will not be emitted");
    }

    // Return objects that may be needed elsewhere
    return {
        scene,
        camera,
        renderer,
        player,
        speedLines,
        trailManager,
        walls,
        speedIndicator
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

// Grid covering exactly the arena floor (1 unit cells)
const rebuildGrid = (halfSize: number) => {
    if (gridHelper) {
        scene.remove(gridHelper);
        gridHelper.geometry.dispose();
        (gridHelper.material as THREE.Material).dispose();
    }
    gridHelper = new THREE.GridHelper(halfSize * 2, halfSize * 2, 0xaa77aa, 0xaa77aa);
    scene.add(gridHelper);
    gridHalfSize = halfSize;
};

// Set the arena size to move the walls toward
export const setArenaTargetSize = (halfSize: number) => {
    arenaTargetHalfSize = halfSize;
};

// Current arena half-size (walls are at ±this value)
export const getArenaHalfSize = () => Math.min(arenaHalfSize, arenaTargetHalfSize);

// Glide the walls toward the target size and keep the grid matching them
export const updateArena = (deltaTime: number) => {
    if (arenaHalfSize === arenaTargetHalfSize) return;

    const step = ARENA_RESIZE_SPEED * deltaTime;
    const difference = arenaTargetHalfSize - arenaHalfSize;
    arenaHalfSize = Math.abs(difference) <= step
        ? arenaTargetHalfSize
        : arenaHalfSize + Math.sign(difference) * step;

    const scale = arenaHalfSize / BASE_ARENA_HALF_SIZE;
    walls.forEach(wall => { wall.scale.x = scale; });
    walls[0].position.x = -arenaHalfSize;
    walls[1].position.x = arenaHalfSize;
    walls[2].position.z = -arenaHalfSize;
    walls[3].position.z = arenaHalfSize;

    const neededGrid = Math.ceil(arenaHalfSize);
    if (neededGrid !== gridHalfSize) rebuildGrid(neededGrid);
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

// Return scene objects for use elsewhere
export const getSceneObjects = () => {
    return {
        scene,
        camera,
        renderer,
        player,
        speedLines,
        trailManager,
        walls,
        speedIndicator
    };
};