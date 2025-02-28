<!-- src/components/ScoreDisplay.vue -->
<template>
    <div class="score-display">
        <span class="score">{{ formattedScore }}</span>
    </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { useGameStore } from '../stores/gameStore';

export default defineComponent({
    name: 'ScoreDisplay',
    setup() {
        const gameStore = useGameStore();

        const formattedScore = computed(() => {
            return Math.floor(gameStore.score).toLocaleString();
        });

        return {
            formattedScore
        };
    }
});
</script>

<style scoped>
.score-display {
    position: absolute;
    top: 20px;
    right: 20px;
    background-color: rgba(0, 0, 0, 0.5);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    font-family: 'Arial', sans-serif;
    font-size: 1.5rem;
    z-index: 10;
}

.score {
    font-weight: bold;
}
</style>