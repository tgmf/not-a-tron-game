<!-- <script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script> -->
<template>
  <GameCanvas />
</template>

<script>
import GameCanvas from './components/GameCanvas.vue'

export default {
  name: 'App',
  components: {
    GameCanvas
  }
}
</script>