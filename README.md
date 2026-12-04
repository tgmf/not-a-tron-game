# not-a-tron-game

## Multiplayer

Everyone online shares one arena, which grows with the player count (half-size = 50 × √players).
The relay in [`server/`](server/) is a Cloudflare Worker with one Durable Object: it tracks who is
connected, assigns colors and arena size, and relays events. Each client simulates and owns its own bike.

Without `VITE_MP_SERVER_URL` the game runs single-player.

**Local dev** (two terminals):

```sh
cd server && npm install && npm run dev   # relay on ws://127.0.0.1:8787/ws
npm run dev                               # game; .env.development points at the local relay
```

**Deploy**

- Game: every push to `main` builds and deploys to GitHub Pages at https://notatron.tgmf.st
  (`.github/workflows/pages.yml`). The relay URL comes from `.env.production`.
- Relay (free Workers plan is enough), redeploy after changing `server/`:

```sh
cd server && npx wrangler login && npm run deploy
```

The bike model is "Light cycle" by Saikat24, CC-BY-4.0 — see `public/models/light_cycle.license.txt`.

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vitejs.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
