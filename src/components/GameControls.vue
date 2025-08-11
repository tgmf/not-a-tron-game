<!-- src/components/GameControls.vue -->
<template>
    <div class="game-controls" v-if="!playerStore.isMoving || !gameStore.isPlaying">
        <h3>Controls</h3>
        <ul>
            <li><strong>Space:</strong> Start/Pause</li>
            <li><strong>Left Arrow:</strong> Turn Left</li>
            <li><strong>Right Arrow:</strong> Turn Right</li>
            <li><strong>M:</strong> Toggle Memory Debug</li>
            <li><strong>Ctrl+G:</strong> Force Garbage Collection</li>
        </ul>
        <p v-if="!gameStore.isPlaying">Press Space to start</p>
        <p v-else-if="!playerStore.isMoving">Game paused</p>

        <div class="memory-info" v-if="showMemoryInfo">
            <h4>Memory Debug</h4>
            <div class="memory-stats">
                <div>Games: {{ memoryStats.gamesPlayed }}</div>
                <div>Trails: {{ memoryStats.trailSegments }}</div>
                <div>Last cleanup: {{ timeSinceCleanup }}s ago</div>
            </div>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, onUnmounted, computed } from 'vue';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { memoryManager } from '../game/memoryManager';

export default defineComponent({
    name: 'GameControls',
    setup() {
        const gameStore = useGameStore();
        const playerStore = usePlayerStore();
        const showMemoryInfo = ref(false);
        const memoryStats = ref(memoryManager.getStats());

        let updateInterval: number | null = null;

        // Computed property for time since cleanup
        const timeSinceCleanup = computed(() => {
            const timeDiff = Date.now() - memoryStats.value.lastCleanup;
            return Math.floor(timeDiff / 1000);
        });

        // Update memory stats periodically
        const updateMemoryStats = () => {
            memoryStats.value = memoryManager.getStats();
        };

        // Handle keyboard input for toggling memory info
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.code === 'KeyM') {
                showMemoryInfo.value = !showMemoryInfo.value;
                if (showMemoryInfo.value) {
                    updateMemoryStats();
                }
            }
        };

        onMounted(() => {
            // Update memory stats every second
            updateInterval = window.setInterval(updateMemoryStats, 1000);

            // Listen for M key to show memory info
            document.addEventListener('keydown', handleKeyDown);
        });

        onUnmounted(() => {
            if (updateInterval) {
                clearInterval(updateInterval);
            }
            document.removeEventListener('keydown', handleKeyDown);
        });

        return {
            gameStore,
            playerStore,
            showMemoryInfo,
            memoryStats,
            timeSinceCleanup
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

h4 {
    margin: 1rem 0 0.5rem 0;
    color: #00ff00;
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

.memory-info {
    border-top: 1px solid #333;
    margin-top: 1rem;
    padding-top: 0.5rem;
}

.memory-stats {
    font-family: 'Courier New', monospace;
    font-size: 0.9em;
    color: #00ff00;
}

.memory-stats div {
    margin-bottom: 0.2rem;
}
</style>