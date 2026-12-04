<!-- src/components/GameControls.vue -->
<template>
    <div class="game-controls" v-if="!playerStore.isMoving || !gameStore.isPlaying">
        <h3>Controls</h3>
        <ul>
            <li><strong>Space:</strong> Start/Pause</li>
            <li><strong>Left Arrow:</strong> Turn Left</li>
            <li><strong>Right Arrow:</strong> Turn Right</li>
        </ul>
        <p v-if="!gameStore.isPlaying">Press Space to start</p>
        <p v-else-if="!playerStore.isMoving">Game paused</p>
    </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';

export default defineComponent({
    name: 'GameControls',
    setup() {
        const gameStore = useGameStore();
        const playerStore = usePlayerStore();

        return {
            gameStore,
            playerStore
        };
    }
});
</script>

<style scoped>
.game-controls {
    position: absolute;
    bottom: 20px;
    left: 20px;
    background-color: rgba(0, 0, 0, 0.5);
    color: white;
    padding: 1rem;
    border-radius: 4px;
    font-family: 'Arial', sans-serif;
    max-width: 300px;
    z-index: 10;
}

h3 {
    margin-top: 0;
    margin-bottom: 0.5rem;
}

ul {
    padding-left: 1.2rem;
    margin-bottom: 0.5rem;
}

p {
    margin-top: 0.5rem;
    margin-bottom: 0;
    font-style: italic;
}
</style>
