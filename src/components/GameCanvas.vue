<template>
    <div>
        <div id="game-canvas" tabindex="0" @keydown="handleKeyDown"></div>
    </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, onUnmounted, ref } from 'vue';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore'
import { usePlayerStore } from '../stores/playerStore'
import { useSettingsStore } from '../stores/settingsStore'
import { initThree, handleResize, animate } from '../game/gameInit';
import { handleKeyDown, updatePlayerPosition, endGame, baseSpeed } from '../game/gameLogic';
import { createScoreIndicator, updateScoreIndicator, updateScoreIndicatorPosition, startScoreCounter } from '../game/ui';
import { createWallMaterial, createTrailMaterials, createPlayerMaterial } from '../materials/gameMaterials';

export default defineComponent({
    name: 'GameCanvas',
    setup() {
        const gameStore = useGameStore()
        const playerStore = usePlayerStore()
        const settingsStore = useSettingsStore()
        const isMoving = ref(false);
        const gameScore = ref(0);
        const currentSpeed = ref(baseSpeed);

        onMounted(() => {
            initThree();
            animate(isMoving);
            gameStore.startGame();
            const canvas = document.getElementById('game-canvas');
            if (canvas) canvas.focus();
            window.addEventListener('resize', handleResize);
            startScoreCounter(isMoving, gameScore);
        });

        onUnmounted(() => {
            gameStore.endGame();
            window.removeEventListener('resize', handleResize);
        });

        const handleKeyDownWrapper = (event: KeyboardEvent) => {
            handleKeyDown(event, player, direction.value, isMoving.value, currentSpeed);
        };

        const updatePlayerPositionWrapper = () => {
            updatePlayerPosition(player, direction.value, isMoving.value, camera, gameStore, opponentTrailSegments, currentSpeed);
        };

        const resetGame = () => {
            isMoving.value = false;
            currentSpeed.value = baseSpeed; // Reset currentSpeed to baseSpeed
            // Additional reset logic if needed
        };

        return {
            handleKeyDown: handleKeyDownWrapper,
            updatePlayerPosition: updatePlayerPositionWrapper,
            resetGame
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
</style>