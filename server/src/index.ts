import { DurableObject } from 'cloudflare:workers'

interface Env {
  ARENA: DurableObjectNamespace<Arena>
}

interface PlayerInfo {
  id: string
  color: number
}

interface ScoreEntry {
  name: string
  score: number
}

const LEADERBOARD_SIZE = 10
const MAX_NAME_LENGTH = 16

// Neon palette handed out to players (least-used color first)
const COLORS = [0xff00ff, 0x00ffff, 0xffff00, 0xff6600, 0x00ff66, 0x6699ff, 0xff3366, 0xccff00]

// Arena half-size grows so that floor area per player stays constant
const BASE_ARENA_HALF_SIZE = 50
const arenaHalfSize = (players: number) => Math.round(BASE_ARENA_HALF_SIZE * Math.sqrt(Math.max(1, players)))

// Client message types the relay accepts
const RELAYED_TYPES = new Set(['spawn', 'turn', 'state', 'die', 'sync'])
const MAX_MESSAGE_LENGTH = 16 * 1024

/**
 * One shared arena. The server only tracks who is connected and relays messages;
 * each client is the authority for its own bike and trail.
 */
export class Arena extends DurableObject<Env> {
  async fetch(): Promise<Response> {
    const { 0: client, 1: server } = new WebSocketPair()

    const others = this.players()
    const used = new Map<number, number>()
    for (const p of others) used.set(p.color, (used.get(p.color) ?? 0) + 1)
    const color = [...COLORS].sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0))[0]
    const me: PlayerInfo = { id: crypto.randomUUID().slice(0, 8), color }

    this.ctx.acceptWebSocket(server)
    server.serializeAttachment(me)

    const arena = arenaHalfSize(others.length + 1)
    const scores = await this.scores()
    server.send(JSON.stringify({ t: 'welcome', id: me.id, color: me.color, peers: others, arena, scores }))
    this.broadcast({ t: 'join', id: me.id, color: me.color, arena }, server)

    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    if (typeof message !== 'string' || message.length > MAX_MESSAGE_LENGTH) return

    let data: Record<string, unknown>
    try {
      data = JSON.parse(message)
    } catch {
      return
    }
    if (!data || typeof data.t !== 'string' || !RELAYED_TYPES.has(data.t)) return

    if (data.t === 'die') await this.recordScore(data.name, data.score)

    const sender = ws.deserializeAttachment() as PlayerInfo
    const { to, ...payload } = data
    const out = JSON.stringify({ ...payload, id: sender.id })

    if (data.t === 'sync' && to !== undefined) {
      // Snapshot for one newly joined player only (without `to` it goes to everyone)
      for (const socket of this.ctx.getWebSockets()) {
        if ((socket.deserializeAttachment() as PlayerInfo).id === to) socket.send(out)
      }
    } else {
      this.broadcastRaw(out, ws)
    }
  }

  async webSocketClose(ws: WebSocket, code: number) {
    this.handleLeave(ws)
    try {
      ws.close(code === 1005 ? 1000 : code, 'bye')
    } catch {
      // already closed
    }
  }

  async webSocketError(ws: WebSocket) {
    this.handleLeave(ws)
  }

  private handleLeave(ws: WebSocket) {
    const { id } = ws.deserializeAttachment() as PlayerInfo
    const remaining = this.ctx.getWebSockets().filter((s) => s !== ws).length
    this.broadcast({ t: 'leave', id, arena: arenaHalfSize(remaining) }, ws)
  }

  private async scores(): Promise<ScoreEntry[]> {
    return (await this.ctx.storage.get<ScoreEntry[]>('scores')) ?? []
  }

  // Keep the top scores (client-reported: this is a demo, so no cheat protection)
  private async recordScore(name: unknown, score: unknown) {
    if (typeof score !== 'number' || !Number.isFinite(score) || score <= 0) return
    const entry: ScoreEntry = {
      name: typeof name === 'string' ? name.trim().slice(0, MAX_NAME_LENGTH) : '',
      score: Math.floor(score)
    }

    const scores = await this.scores()
    if (scores.length >= LEADERBOARD_SIZE && entry.score <= scores[scores.length - 1].score) return
    scores.push(entry)
    scores.sort((a, b) => b.score - a.score)
    scores.length = Math.min(scores.length, LEADERBOARD_SIZE)

    await this.ctx.storage.put('scores', scores)
    this.broadcast({ t: 'scores', scores })
  }

  private players(): PlayerInfo[] {
    return this.ctx.getWebSockets().map((s) => s.deserializeAttachment() as PlayerInfo)
  }

  private broadcast(data: object, except?: WebSocket) {
    this.broadcastRaw(JSON.stringify(data), except)
  }

  private broadcastRaw(message: string, except?: WebSocket) {
    for (const socket of this.ctx.getWebSockets()) {
      if (socket === except) continue
      try {
        socket.send(message)
      } catch {
        // socket is closing; its close handler will clean up
      }
    }
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname !== '/ws') return new Response('not-a-tron relay', { status: 200 })
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 })
    }
    return env.ARENA.get(env.ARENA.idFromName('main')).fetch(request)
  }
} satisfies ExportedHandler<Env>
