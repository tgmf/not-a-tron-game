<template>
    <div>
        <div id="game-canvas" tabindex="0" @keydown="handleKeyDown"></div>
        <div v-if="gameState.gameOver" class="game-over">
            <h2>Game Over!</h2>
            <p>Your score: {{ gameState.currentScore }}</p>
            <button @click="restartGame">Play Again</button>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, onUnmounted, watch } from 'vue';
import * as THREE from 'three';
import { useGameStores } from '../stores/gameStore';
import { useEventStore, GameEvent } from '../stores/eventStore';
import { initThree, handleResize, animate, getSceneObjects } from '../game/gameInit';
import { handleKeyDown, updateGame, resetGame } from '../game/gameLogic';
import { updateScoreIndicator } from '../game/ui';

export default defineComponent({
    name: 'GameCanvas',
    setup() {
        // Get stores
        const { gameState, player, scene } = useGameStores();
        const eventStore = useEventStore();

        // Game objects
        let sceneObjects: ReturnType<typeof getSceneObjects> | null = null;

        // Handle keyboard input
        const handleKeyInput = (event: KeyboardEvent) => {
            if (!sceneObjects) return;
            handleKeyDown(event, sceneObjects.player, sceneObjects);
        };

        // Start a new game
        const restartGame = () => {
            if (!sceneObjects) return;
            resetGame(sceneObjects.player, sceneObjects);
        };

        // Setup game event listeners
        const setupEvents = () => {
            // Listen for game end events
            eventStore.on(GameEvent.GAME_END, (payload) => {
                console.log('Game over!', payload);
                // Display game over UI is now handled by the template
            });

            // Listen for score updates
            eventStore.on(GameEvent.SCORE_UPDATE, (payload) => {
                if (sceneObjects && sceneObjects.scoreIndicator) {
                    updateScoreIndicator(payload.score, sceneObjects.scoreIndicator);
                }
            });
        };

        // Game loop
        const gameLoop = () => {
            if (!sceneObjects) return;

            // Update game state
            if (gameState.isPlaying && !gameState.gameOver) {
                updateGame(sceneObjects.player, sceneObjects);
            }

            // Request next frame
            requestAnimationFrame(gameLoop);
        };

        // Initialize the game
        onMounted(() => {
            // Initialize Three.js scene
            sceneObjects = initThree();

            // Start animation loop
            animate();

            // Start game logic loop
            gameLoop();

            // Start new game
            gameState.startGame();

            // Setup event listeners
            setupEvents();

            // Focus the canvas for keyboard input
            const canvas = document.getElementById('game-canvas');
            if (canvas) canvas.focus();

            // Handle window resize
            window.addEventListener('resize', handleResize);
        });

        // Cleanup
        onUnmounted(() => {
            // End game
            gameState.endGame();

            // Remove event listeners
            window.removeEventListener('resize', handleResize);

            // Dispose of Three.js resources if needed
            if (sceneObjects && sceneObjects.renderer) {
                sceneObjects.renderer.dispose();
            }
        });

        return {
            gameState,
            player,
            scene,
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