<template>
    <div>
        <div id="game-canvas" tabindex="0" @keydown="handleKeyInput"></div>
        <div v-if="gameStore.isGameOver" class="game-over">
            <h2>Game Over!</h2>
            <p>Your score: {{ Math.floor(gameStore.score) }}</p>
            <p v-if="gameStore.score === gameStore.highScore" class="high-score">New High Score!</p>
            <p v-else>High Score: {{ Math.floor(gameStore.highScore) }}</p>
            <button @click="restartGame">Play Again</button>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, onUnmounted, ref } from 'vue';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useEventStore, GameEvent } from '../stores/eventStore';
import { updateCameraPosition, updateOrbitingCamera } from '../game/camera'
import { initThree, handleResize, animate, getSceneObjects } from '../game/gameInit';
import { handleKeyDown, updateGame, resetGame } from '../game/gameLogic';
// Import without creating the overlay
// import { createGameOverlay } from '../game/ui';

export default defineComponent({
    name: 'GameCanvas',
    setup() {
        // Get stores
        const gameStore = useGameStore();
        const playerStore = usePlayerStore();
        const settingsStore = useSettingsStore();
        const eventStore = useEventStore();

        // Scene objects reference
        const sceneObjects = ref<ReturnType<typeof getSceneObjects> | null>(null);

        // Game loop timing
        let lastTime = 0;
        let animationFrameId: number | null = null;

        // Handle keyboard input
        const handleKeyInput = (event: KeyboardEvent) => {
            if (!sceneObjects.value) return;
            handleKeyDown(event, sceneObjects.value.player, sceneObjects.value);
        };

        // Start a new game
        const restartGame = () => {
            if (!sceneObjects.value) return;
            resetGame(sceneObjects.value.player, sceneObjects.value);
        };

        // Game loop with delta time
        const gameLoop = (time: number) => {
            if (!sceneObjects.value) return;

            // Calculate delta time (in seconds)
            const delta = (time - lastTime) / 1000;
            lastTime = time;

            // Apply game speed multiplier from settings
            const scaledDelta = delta * settingsStore.gameSpeed;

            // ALWAYS update camera, even when game is over
            if (sceneObjects.value.camera && sceneObjects.value.player) {
                // Use orbiting camera when player is not moving OR when game is over
                if (!playerStore.isMoving || !gameStore.isPlaying) {
                    updateOrbitingCamera(
                        sceneObjects.value.camera,
                        sceneObjects.value.player.object,
                        5,  // orbit radius
                        0.001  // orbit speed
                    );
                } else {
                    // Use following camera when player is moving and game is playing
                    updateCameraPosition(
                        sceneObjects.value.camera,
                        sceneObjects.value.player.object,
                        playerStore.isMoving
                    );
                }
            }

            // Update game state only if playing
            if (gameStore.isPlaying) {
                // Update regular game logic
                updateGame(sceneObjects.value.player, sceneObjects.value, scaledDelta);
            }

            // Request next frame
            animationFrameId = requestAnimationFrame(gameLoop);
        };

        // Initialize the game
        onMounted(() => {
            // Initialize Three.js scene
            sceneObjects.value = initThree();

            // Start animation loop
            animate();

            // Don't create the overlay
            // createGameOverlay();

            // Start game logic loop with timing
            lastTime = performance.now();
            animationFrameId = requestAnimationFrame(gameLoop);

            // Start new game
            gameStore.startGame();

            // Listen for game events
            eventStore.on(GameEvent.GAME_END, (payload) => {
                console.log('Game over!', payload);
            });

            // Focus the canvas for keyboard input
            const canvas = document.getElementById('game-canvas');
            if (canvas) canvas.focus();

            // Handle window resize
            window.addEventListener('resize', handleResize);
        });

        // Cleanup
        onUnmounted(() => {
            // End game
            gameStore.endGame();

            // Cancel animation frame
            if (animationFrameId !== null) {
                cancelAnimationFrame(animationFrameId);
            }

            // Remove event listeners
            window.removeEventListener('resize', handleResize);

            // Dispose of Three.js resources if needed
            if (sceneObjects.value && sceneObjects.value.renderer) {
                sceneObjects.value.renderer.dispose();
            }
        });

        return {
            gameStore,
            playerStore,
            handleKeyInput,
            restartGame
        };
    }
});
</script>

<style scoped>
#game-canvas {
    width: 100%;
    height: 100vh;
    outline: none;
}

.game-over {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 2rem;
    border-radius: 8px;
    text-align: center;
}

.high-score {
    color: #ffeb3b;
    font-weight: bold;
    font-size: 1.2em;
}

.game-over button {
    background-color: #9c27b0;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
    margin-top: 1rem;
}

.game-over button:hover {
    background-color: #7b1fa2;
}
</style>