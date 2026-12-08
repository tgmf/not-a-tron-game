<template>
    <div class="touch-controls">
        <button class="side left" aria-label="Turn left" @pointerdown.prevent="$emit('turn', 'left')">‹</button>
        <button class="side right" aria-label="Turn right" @pointerdown.prevent="$emit('turn', 'right')">›</button>
        <button class="pause" aria-label="Pause" @pointerdown.prevent="$emit('pause')">❚❚</button>
    </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

// Shown only on touch screens (see the media query below)
export default defineComponent({
    name: 'TouchControls',
    emits: ['turn', 'pause']
});
</script>

<style scoped>
.touch-controls {
    display: none;
}

@media (hover: none) and (pointer: coarse) {
    .touch-controls {
        display: block;
    }
}

button {
    position: absolute;
    border: none;
    color: rgba(255, 255, 255, 0.35);
    background: transparent;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    -webkit-tap-highlight-color: transparent;
}

.side {
    top: 0;
    bottom: 0;
    width: 50%;
    font-size: 4rem;
    z-index: 20;
}

.side:active {
    background-color: rgba(255, 255, 255, 0.08);
}

.left {
    left: 0;
    text-align: left;
    padding-left: 1.5rem;
}

.right {
    right: 0;
    text-align: right;
    padding-right: 1.5rem;
}

.pause {
    top: 16px;
    left: 50%;
    transform: translateX(-50%);
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background-color: rgba(0, 0, 0, 0.4);
    color: white;
    font-size: 1.2rem;
    z-index: 21;
}
</style>
