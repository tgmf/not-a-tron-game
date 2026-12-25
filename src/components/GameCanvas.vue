<template>
    <div>
        <div id="game-canvas" tabindex="0" @keydown="handleKeyInput"></div>
        <StartScreen v-if="gameStore.isPlaying && !playerStore.isMoving" :gamepad-connected="gamepadConnected" @play="play" />
        <TouchControls v-if="gameStore.isPlaying && playerStore.isMoving" @turn="touchTurn" @pause="touchPause" />
        <div v-if="gameStore.isGameOver" class="game-over">
            <h2>Game Over!</h2>
            <p>Your score: {{ Math.floor(gameStore.score) }}</p>
            <p>Max speed: {{ (880 * playerStore.maxSpeed).toFixed(0) }}p/s</p>
            <p v-if="gameStore.score === gameStore.highScore" class="high-score">New High Score!</p>
            <p v-else>High Score: {{ Math.floor(gameStore.highScore) }}</p>
            <button ref="playAgainButton" @click="restartGame">Play Again</button>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, onUnmounted, ref, shallowRef, nextTick, watch } from 'vue';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { useEventStore, GameEvent } from '../stores/eventStore';
import { updateCameraPosition, updateOrbitingCamera } from '../game/camera'
import { initThree, handleResize, getSceneObjects, updateArena } from '../game/gameInit';
import { initMultiplayer, updateMultiplayer, disposeMultiplayer } from '../game/multiplayer';
import { handleKeyDown, updateGame, resetGame, toggleMoving, turn } from '../game/gameLogic';
import { createGamepadInput } from '../game/gamepad';
import StartScreen from './StartScreen.vue';
import TouchControls from './TouchControls.vue';

export default defineComponent({
    name: 'GameCanvas',
    components: { StartScreen, TouchControls },
    setup() {
        // Get stores
        const gameStore = useGameStore();
        const playerStore = usePlayerStore();
        const eventStore = useEventStore();

        // Scene objects reference (shallow: Three.js objects must not be wrapped in reactive proxies)
        const sceneObjects = shallowRef<ReturnType<typeof getSceneObjects> | null>(null);

        // Template ref for the Play Again button
        const playAgainButton = ref<HTMLButtonElement | null>(null);

        // Game loop timing: game logic runs in fixed 60Hz steps so speed doesn't depend on monitor refresh rate
        const FIXED_STEP = 1 / 60;
        const MAX_FRAME_DELTA = 0.25; // avoid a burst of catch-up steps after the tab was hidden
        let lastTime = 0;
        let accumulator = 0;
        let animationFrameId: number | null = null;

        // Controller
        const GAME_OVER_LOCK = 500; // ms before a controller can restart, so a late press doesn't skip the score
        const gamepad = createGamepadInput();
        const gamepadConnected = ref(false);
        let gameOverAt = 0;

        const onGameEnd = (payload: unknown) => {
            console.log('Game over!', payload);
            gameOverAt = performance.now();
            gamepad.rumble();
        };

        // Handle keyboard input
        const handleKeyInput = (event: KeyboardEvent) => {
            if (!sceneObjects.value) return;
            gamepad.deactivate();
            handleKeyDown(event, sceneObjects.value.player, sceneObjects.value);
        };

        // Start a new game
        const restartGame = () => {
            if (!sceneObjects.value) return;
            resetGame(sceneObjects.value.player, sceneObjects.value);
            // The Play Again button is about to disappear; give keyboard focus back to the game
            document.getElementById('game-canvas')?.focus();
        };

        // Start/resume from the start screen
        const play = () => {
            if (!sceneObjects.value || playerStore.isMoving) return;
            toggleMoving(sceneObjects.value);
            document.getElementById('game-canvas')?.focus();
        };

        // Touch buttons (mobile)
        const touchTurn = (side: 'left' | 'right') => {
            if (!sceneObjects.value) return;
            gamepad.deactivate();
            turn(side, sceneObjects.value.player, sceneObjects.value);
        };

        const touchPause = () => {
            if (!sceneObjects.value || !playerStore.isMoving) return;
            toggleMoving(sceneObjects.value);
        };

        // Controller: same actions as the keyboard, read once per frame
        const handleGamepad = () => {
            if (!sceneObjects.value) return;
            const { confirm, menu, turns, connected, lost } = gamepad.poll();
            gamepadConnected.value = connected;

            if (playerStore.isMoving) {
                if (menu || lost) {
                    toggleMoving(sceneObjects.value);
                    return;
                }
                for (const side of turns) turn(side, sceneObjects.value.player, sceneObjects.value);
            } else if (confirm || menu) {
                if (gameStore.isPlaying) play();
                else if (performance.now() - gameOverAt >= GAME_OVER_LOCK) restartGame();
            }
        };

        // Watch for game over state changes to focus the Play Again button
        watch(() => gameStore.isGameOver, (isGameOver) => {
            if (isGameOver) {
                nextTick(() => {
                    if (playAgainButton.value) {
                        playAgainButton.value.focus();
                    }
                });
            }
        });

        // Game loop with delta time
        const gameLoop = (time: number) => {
            if (!sceneObjects.value) return;

            // Calculate delta time (in seconds), clamped for long pauses
            const delta = Math.min((time - lastTime) / 1000, MAX_FRAME_DELTA);
            lastTime = time;

            handleGamepad();

            // Update game state in fixed steps
            accumulator += delta;
            while (accumulator >= FIXED_STEP) {
                accumulator -= FIXED_STEP;
                if (gameStore.isPlaying) {
                    updateGame(sceneObjects.value.player, sceneObjects.value, FIXED_STEP);
                }
            }

            // Other players and the arena keep going even when we're dead
            updateMultiplayer(delta);
            updateArena(delta);

            // ALWAYS update camera, even when game is over
            if (sceneObjects.value.camera && sceneObjects.value.player) {
                // Use orbiting camera when player is not moving OR when game is over
                if (!playerStore.isMoving || !gameStore.isPlaying) {
                    updateOrbitingCamera(
                        sceneObjects.value.camera,
                        sceneObjects.value.player.object,
                        delta,
                        5,  // orbit radius
                        0.06  // orbit speed (rad/s)
                    );
                } else {
                    // Use following camera when player is moving and game is playing
                    updateCameraPosition(
                        sceneObjects.value.camera,
                        sceneObjects.value.player.object,
                        playerStore.isMoving,
                        delta
                    );
                }
            }

            // Render the scene
            sceneObjects.value.renderer.render(sceneObjects.value.scene, sceneObjects.value.camera);

            // Request next frame
            animationFrameId = requestAnimationFrame(gameLoop);
        };

        // Initialize the game
        onMounted(() => {
            // Initialize Three.js scene
            sceneObjects.value = initThree();

            // Start game loop (updates and renders) with timing
            lastTime = performance.now();
            animationFrameId = requestAnimationFrame(gameLoop);

            // Start new game
            gameStore.startGame();

            // Join the shared arena (no-op without a configured server)
            initMultiplayer(sceneObjects.value);

            // Listen for game events
            eventStore.on(GameEvent.GAME_END, onGameEnd);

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
            disposeMultiplayer();

            // Cancel animation frame
            if (animationFrameId !== null) {
                cancelAnimationFrame(animationFrameId);
            }

            // Remove event listeners
            window.removeEventListener('resize', handleResize);
            eventStore.off(GameEvent.GAME_END, onGameEnd);

            // Dispose of Three.js resources if needed
            if (sceneObjects.value && sceneObjects.value.renderer) {
                sceneObjects.value.renderer.dispose();
            }
        });

        return {
            gameStore,
            playerStore,
            handleKeyInput,
            restartGame,
            play,
            touchTurn,
            touchPause,
            playAgainButton,
            gamepadConnected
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