<template>
    <div>
        <div id="game-canvas" tabindex="0" @keydown="handleKeyDown"></div>
        <div v-if="!gameStore.isPlaying && gameStore.score > 0" class="game-over">
            <h2>Game Over!</h2>
            <p>Your score: {{ Math.floor(gameStore.score) }}</p>
            <button @click="restartGame">Play Again</button>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, onUnmounted, ref } from 'vue';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { useEventStore, GameEvent } from '../stores/eventStore';
import { initThree, handleResize, animate, getSceneObjects } from '../game/gameInit';
import { handleKeyDown, updateGame, resetGame } from '../game/gameLogic';

export default defineComponent({
    name: 'GameCanvas',
    setup() {
        // Get stores
        const gameStore = useGameStore();
        const playerStore = usePlayerStore();
        const eventStore = useEventStore();

        // Scene objects reference
        const sceneObjects = ref<ReturnType<typeof getSceneObjects> | null>(null);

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

        // Game loop
        const gameLoop = () => {
            if (!sceneObjects.value) return;

            // Update game state
            if (gameStore.isPlaying) {
                updateGame(sceneObjects.value.player, sceneObjects.value);
            }

            // Request next frame
            requestAnimationFrame(gameLoop);
        };

        // Initialize the game
        onMounted(() => {
            // Initialize Three.js scene
            sceneObjects.value = initThree();

            // Start animation loop
            animate();

            // Start game logic loop
            gameLoop();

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
            handleKeyDown: handleKeyInput,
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