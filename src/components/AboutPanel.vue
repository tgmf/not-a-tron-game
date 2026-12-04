<template>
    <div class="about-panel">
        <h3>About</h3>

        <p class="credit">game by <a href="tgmf.st" target="_blank" rel="noopener">tgmf</a></p>

        <p class="credit">
            Bike model based on
            <a href="https://sketchfab.com/3d-models/light-cycle-1ad3e8ebd7c147f28ba9ffcaf56d693b" target="_blank" rel="noopener">"Light cycle"</a>
            by <a href="https://sketchfab.com/Saikat24" target="_blank" rel="noopener">Saikat24</a>,
            licensed under
            <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.
        </p>

        <div class="buttons">
            <button @click="$emit('close')" class="close-button">Close</button>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
    name: 'AboutPanel',
    emits: ['close']
});
</script>

<style scoped>
.about-panel {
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
    max-width: 420px;
}

h3 {
    margin-top: 0;
}

.credit {
    line-height: 1.5;
}

a {
    color: #ce93d8;
}

.buttons {
    display: flex;
    justify-content: flex-end;
    margin-top: 1.5rem;
}

button {
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
}

.close-button {
    background-color: #616161;
}

.close-button:hover {
    background-color: #424242;
}
</style>
