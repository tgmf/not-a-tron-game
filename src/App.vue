<!-- src/App.vue -->
<template>
  <GameCanvas />
  <ScoreDisplay />
  <GameControls />
  <!-- <SettingsPanel /> --> <!-- Uncomment when implemented -->
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import GameCanvas from './components/GameCanvas.vue';
import ScoreDisplay from './components/ScoreDisplay.vue';
import GameControls from './components/GameControls.vue';
// import SettingsPanel from './components/SettingsPanel.vue'; // Uncomment when implemented

export default defineComponent({
  name: 'App',
  components: {
    GameCanvas,
    ScoreDisplay,
    GameControls
    // SettingsPanel // Uncomment when implemented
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
</style>