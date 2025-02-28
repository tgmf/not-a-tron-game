<template>
  <GameCanvas />
  <ScoreDisplay />
  <GameControls />
  <SettingsPanel v-if="showSettings" @close="toggleSettings" />
  <button class="settings-button" @click="toggleSettings">
    <span v-if="!showSettings">⚙️ Settings</span>
    <span v-else>✕ Close</span>
  </button>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import GameCanvas from './components/GameCanvas.vue';
import ScoreDisplay from './components/ScoreDisplay.vue';
import GameControls from './components/GameControls.vue';
import SettingsPanel from './components/SettingsPanel.vue';

export default defineComponent({
  name: 'App',
  components: {
    GameCanvas,
    ScoreDisplay,
    GameControls,
    SettingsPanel
  },
  setup() {
    const showSettings = ref(false);

    const toggleSettings = () => {
      showSettings.value = !showSettings.value;
    };

    return {
      showSettings,
      toggleSettings
    };
  }
});
</script>

<style>
html,
body {
  margin: 0;
  padding: 0;
  overflow: hidden;
  width: 100%;
  height: 100%;
}

#app {
  font-family: Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  width: 100%;
  height: 100vh;
  position: relative;
}

.settings-button {
  position: absolute;
  top: 20px;
  left: 20px;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  font-size: 16px;
  cursor: pointer;
  z-index: 100;
}

.settings-button:hover {
  background-color: rgba(0, 0, 0, 0.7);
}
</style>