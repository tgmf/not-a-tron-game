import * as THREE from 'three';
import { updateCameraPosition, updateOrbitingCamera } from './camera';
import Player from './player';
import { createScoreIndicator } from './ui';

let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let player: Player;
let walls: THREE.Object3D[];
let speedLines: THREE.LineSegments;
let scoreIndicator: THREE.Sprite;

export const initThree = () => {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('game-canvas').appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xff4040);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xff4040, 0.5);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    const gridHelper = new THREE.GridHelper(100, 100, 0xaa77aa, 0xaa77aa);
    scene.add(gridHelper);

    player = new Player();
    scene.add(player.object);

    player.loadModel('/models/light_cycle.glb');

    updateCameraPosition(camera, player.object, new THREE.Vector3(0, 0, 1), false, true);

    walls = createWalls();
    walls.forEach(wall => scene.add(wall));

    createSpeedLines(scene);
    createScoreIndicator(scene);
};

export const handleResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
};

export const animate = (isMoving: any) => {
    const animateLoop = () => {
        requestAnimationFrame(animateLoop);
        if (isMoving.value) {
            updatePlayerPosition(player, new THREE.Vector3(0, 0, 1), isMoving.value, camera, gameStore);
            updateCameraPosition(camera, player.object, new THREE.Vector3(0, 0, 1), isMoving.value);
        } else {
            updateOrbitingCamera(camera, player.object);
        }
        // updateTrailMaterialTime();
        updateModelOrientation();
        renderer