<template>
    <div class="settings-panel" v-if="showSettings">
        <h3>Game Settings</h3>

        <div class="setting">
            <label>Game Speed</label>
            <input type="range" min="0.5" max="2" step="0.1" v-model="gameSpeed" />
            <span>{{ gameSpeed }}x</span>
        </div>

        <button @click="resetSettings">Reset to Default</button>
    </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue';
import { useSettingsStore } from '../stores/settingsStore';

export default defineComponent({
    name: 'SettingsPanel',
    setup() {
        const settingsStore = useSettingsStore();
        const showSettings = ref(false);

        // Two-way binding for settings
        const gameSpeed = computed({
            get: () => settingsStore.gameSpeed,
            set: (value) => settingsStore.setGameSpeed(Number(value))
        });

        function resetSettings() {
            settingsStore.resetSettings();
        }

        function toggleSettings() {
            showSettings.value = !showSettings.value;
        }

        return {
            showSettings,
            gameSpeed,
            resetSettings,
            toggleSettings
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

label {
    margin-bottom: 0.5rem;
}

button {
    background-color: #9c27b0;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
    margin-top: 1rem;
}

button:hover {
    background-color: #7b1fa2;
}
</style>