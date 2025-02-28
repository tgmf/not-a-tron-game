<template>
    <div class="settings-panel">
        <h3>Game Settings</h3>

        <div class="setting">
            <label>Game Speed</label>
            <input type="range" min="0.5" max="2" step="0.1" v-model="gameSpeed" />
            <span>{{ gameSpeed }}x</span>
        </div>

        <div class="setting">
            <label>
                <input type="checkbox" v-model="showFPS" />
                Show FPS
            </label>
        </div>

        <div class="buttons">
            <button @click="resetSettings" class="reset-button">Reset to Default</button>
            <button @click="$emit('close')" class="close-button">Close</button>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue';
import { useSettingsStore } from '../stores/settingsStore';

export default defineComponent({
    name: 'SettingsPanel',
    emits: ['close'],
    setup() {
        const settingsStore = useSettingsStore();
        const showFPS = ref(false);

        // Two-way binding for settings
        const gameSpeed = computed({
            get: () => settingsStore.gameSpeed,
            set: (value) => settingsStore.setGameSpeed(Number(value))
        });

        function resetSettings() {
            settingsStore.resetSettings();
        }

        return {
            showFPS,
            gameSpeed,
            resetSettings
        };
    }
});
</script>

<style scoped>
.settings-panel {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 1.5rem;
    border-radius: 8px;
    z-index: 100;
    min-width: 300px;
}

.setting {
    margin: 1rem 0;
    display: flex;
    flex-direction: column;
}

.setting:last-of-type {
    flex-direction: row;
    align-items: center;
}

label {
    margin-bottom: 0.5rem;
}

.buttons {
    display: flex;
    justify-content: space-between;
    margin-top: 1.5rem;
}

button {
    background-color: #9c27b0;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
}

.reset-button:hover {
    background-color: #7b1fa2;
}

.close-button {
    background-color: #616161;
}

.close-button:hover {
    background-color: #424242;
}
</style>