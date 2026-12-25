<template>
    <div class="start-screen">
        <div class="panel">
            <h1>not a tron</h1>
            <p v-if="gameStore.onlineCount" class="online">
                ● {{ gameStore.onlineCount }} {{ gameStore.onlineCount === 1 ? 'player' : 'players' }} online
            </p>

            <label class="name">
                <span>Name <span class="optional">(optional)</span></span>
                <input v-model="name" maxlength="16" placeholder="Anonymous" @input="saveName" @keydown.enter="play" />
            </label>

            <p class="high-score">High score: {{ Math.floor(gameStore.highScore).toLocaleString() }}</p>

            <template v-if="gameStore.leaderboard.length">
                <h3>Leaderboard</h3>
                <ol class="leaderboard">
                    <li v-for="(entry, i) in gameStore.leaderboard" :key="i">
                        <span>{{ entry.name || 'Anonymous' }}</span>
                        <span>{{ entry.score.toLocaleString() }}</span>
                    </li>
                </ol>
            </template>

            <h3>Controls</h3>
            <ul class="keys">
                <li><strong>Space:</strong> Start/Pause</li>
                <li><strong>Left Arrow:</strong> Turn Left</li>
                <li><strong>Right Arrow:</strong> Turn Right</li>
            </ul>
            <ul class="touch">
                <li><strong>Tap left/right half:</strong> Turn</li>
                <li><strong>❚❚ at the top:</strong> Pause</li>
            </ul>
            <template v-if="gamepadConnected">
                <h3>Controller</h3>
                <ul>
                    <li><strong>A / ✕:</strong> Start</li>
                    <li><strong>Menu / Options:</strong> Start/Pause</li>
                    <li><strong>D-pad, bumpers or triggers:</strong> Turn</li>
                </ul>
            </template>
            <p v-else class="keys optional">Controller supported</p>

            <div class="buttons">
                <button class="share" @click="share">{{ copied ? 'Link copied!' : 'Invite players' }}</button>
                <button v-if="canFullscreen" class="fullscreen" @click="toggleFullscreen">
                    {{ isFullscreen ? 'Exit fullscreen' : 'Fullscreen' }}
                </button>
                <button class="play" @click="play">{{ gameStore.score > 0 ? 'Resume' : 'Play' }}</button>
            </div>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, onUnmounted, ref } from 'vue';
import { useGameStore } from '../stores/gameStore';

export default defineComponent({
    name: 'StartScreen',
    props: {
        gamepadConnected: { type: Boolean, default: false }
    },
    emits: ['play'],
    setup(_, { emit }) {
        const gameStore = useGameStore();
        const name = ref(gameStore.playerName);
        const copied = ref(false);

        const share = async () => {
            // Touch devices get the native share sheet; desktop (or a failed share) copies the link
            const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
            if (isTouch && navigator.share) {
                try {
                    await navigator.share({ title: document.title, url: window.location.href });
                    return;
                } catch (error) {
                    if ((error as Error).name === 'AbortError') return; // user closed the sheet
                }
            }

            try {
                await navigator.clipboard.writeText(window.location.href);
                copied.value = true;
                window.setTimeout(() => (copied.value = false), 2000);
            } catch {
                // clipboard unavailable (e.g. insecure context): nothing to do
            }
            // Give the keyboard back to the game so Space still starts
            document.getElementById('game-canvas')?.focus();
        };

        // Fullscreen hides the mobile browser UI (not supported on iPhone, so the button hides there)
        const canFullscreen = document.fullscreenEnabled;
        const isFullscreen = ref(!!document.fullscreenElement);
        const onFullscreenChange = () => (isFullscreen.value = !!document.fullscreenElement);
        onMounted(() => document.addEventListener('fullscreenchange', onFullscreenChange));
        onUnmounted(() => document.removeEventListener('fullscreenchange', onFullscreenChange));

        const toggleFullscreen = async () => {
            try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await document.documentElement.requestFullscreen();
            } catch {
                // refused by the browser: stay as we are
            }
            document.getElementById('game-canvas')?.focus();
        };

        // Keyboard focus stays on the game canvas, so Space starts/resumes as usual
        const play = () => emit('play');

        // Save the name as it's typed, so Space-to-start doesn't lose it
        const saveName = () => gameStore.setPlayerName(name.value);

        return { gameStore, name, copied, share, canFullscreen, isFullscreen, toggleFullscreen, play, saveName };
    }
});
</script>

<style scoped>
.start-screen {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 100dvh; /* the visible area, without mobile browser bars */
    display: flex;
    overflow-y: auto; /* scroll when the menu doesn't fit (phones, landscape) */
    overscroll-behavior: contain;
    padding: 1rem;
    box-sizing: border-box;
    background-color: rgba(0, 0, 0, 0.4);
    z-index: 50; /* above score/controls, below the About button and panel */
}

.panel {
    margin: auto; /* centers, but still scrolls from the top when too tall */
    background-color: rgba(0, 0, 0, 0.85);
    color: white;
    padding: 2rem;
    border-radius: 8px;
    min-width: 300px;
    max-width: 420px;
    box-sizing: border-box;
}

h1 {
    margin-top: 0;
    text-align: center;
    color: #ce93d8;
    letter-spacing: 0.1em;
}

h3 {
    margin-bottom: 0.5rem;
}

.online {
    margin: -0.5rem 0 1rem;
    text-align: center;
    color: #69f0ae;
}

ul,
ol {
    padding-left: 1.2rem;
    margin: 0;
}

/* Show the controls for the device in hand */
.touch {
    display: none;
}

@media (hover: none) and (pointer: coarse) {
    .keys {
        display: none;
    }

    .touch {
        display: block;
    }
}

.leaderboard li span:last-child {
    float: right;
    margin-left: 1rem;
}

.name {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
}

.optional {
    color: #aaa;
    font-size: 0.85em;
}

input {
    background: #222;
    color: white;
    border: 1px solid #555;
    border-radius: 4px;
    padding: 0.5rem;
    font-size: 1rem;
}

.high-score {
    color: #ffeb3b;
    font-weight: bold;
}

.buttons {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 1rem;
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

.share,
.fullscreen {
    background-color: #444;
}

.share:hover,
.fullscreen:hover {
    background-color: #555;
}

.play {
    background-color: #9c27b0;
}

.play:hover {
    background-color: #7b1fa2;
}

/* Small screens: tighter layout */
@media (max-width: 480px), (max-height: 600px) {
    .start-screen {
        padding: 0.5rem;
    }

    .panel {
        padding: 1rem 1.25rem;
        min-width: 0;
        width: 100%;
        font-size: 0.9rem;
    }

    h1 {
        font-size: 1.5rem;
        margin-bottom: 0.75rem;
    }

    h3 {
        margin: 0.75rem 0 0.25rem;
    }

    .high-score {
        margin: 0.5rem 0;
    }

    .buttons {
        margin-top: 1rem;
    }
}
</style>
