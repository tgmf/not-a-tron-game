import * as THREE from 'three'
import type Player from './player'
import type { TrailManager } from './trail'
import { RemotePlayer } from './remotePlayer'
import { getArenaHalfSize, setArenaTargetSize } from './gameInit'
import { useGameStore } from '../stores/gameStore'
import { usePlayerStore } from '../stores/playerStore'

// Relay URL, e.g. wss://not-a-tron-relay.<account>.workers.dev/ws. Unset = single player.
const SERVER_URL: string | undefined = import.meta.env.VITE_MP_SERVER_URL
const STATE_INTERVAL = 0.1 // seconds between position reports
const RECONNECT_DELAY = 3000 // ms
const SOLO_ARENA_HALF_SIZE = 50

type Vec2 = [number, number]

interface LocalObjects {
  scene: THREE.Scene
  player: Player
  trailManager: TrailManager
}

let local: LocalObjects | null = null
let socket: WebSocket | null = null
let localId: string | null = null
let reconnectTimer: number | undefined
let stateTimer = 0
const remotes = new Map<string, RemotePlayer>()

// Positions travel as [x, z] rounded to 1cm
const toVec2 = (v: THREE.Vector3): Vec2 => [Math.round(v.x * 100) / 100, Math.round(v.z * 100) / 100]
const toVec3 = ([x, z]: Vec2) => new THREE.Vector3(x, 0, z)

// Players in the arena, us included (0 when offline)
const updateOnlineCount = () => {
  useGameStore().onlineCount = localId ? remotes.size + 1 : 0
}

const send = (message: object) => {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
}

// Local speed is per 60Hz step; the network uses units per second
const localSpeed = () => usePlayerStore().currentSpeed * 60

export const isOnline = () => localId !== null

export const initMultiplayer = (objects: LocalObjects) => {
  if (!SERVER_URL) return
  local = objects
  connect()
}

const connect = () => {
  socket = new WebSocket(SERVER_URL!)
  socket.onmessage = (event) => handleMessage(JSON.parse(event.data))
  socket.onclose = () => {
    removeAllRemotes()
    localId = null
    updateOnlineCount()
    setArenaTargetSize(SOLO_ARENA_HALF_SIZE)
    if (local) reconnectTimer = window.setTimeout(connect, RECONNECT_DELAY)
  }
}

export const disposeMultiplayer = () => {
  local = null
  window.clearTimeout(reconnectTimer)
  socket?.close()
  socket = null
  removeAllRemotes()
}

const addRemote = (id: string, color: number) => {
  if (!local || remotes.has(id)) return
  remotes.set(id, new RemotePlayer(local.scene, color))
}

const removeAllRemotes = () => {
  remotes.forEach((remote) => remote.dispose())
  remotes.clear()
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleMessage = (msg: any) => {
  if (!local) return
  const remote = remotes.get(msg.id)

  switch (msg.t) {
    case 'welcome': {
      localId = msg.id
      local.trailManager.setColor(msg.color)
      local.player.setColor(msg.color)
      msg.peers.forEach((peer: { id: string; color: number }) => addRemote(peer.id, peer.color))
      updateOnlineCount()
      setArenaTargetSize(msg.arena)
      useGameStore().leaderboard = msg.scores ?? []

      // Not started yet: move off the shared origin to a free spot
      const playerStore = usePlayerStore()
      if (!playerStore.isMoving && local.trailManager.segments.length === 0) {
        const spawn = pickSpawnPoint()
        local.player.resetPosition(spawn.position, spawn.direction)
      }
      // Tell everyone our full current state: after a reconnect we may already have a trail
      sendSnapshot()
      break
    }
    case 'join':
      addRemote(msg.id, msg.color)
      updateOnlineCount()
      setArenaTargetSize(msg.arena)
      sendSnapshot(msg.id)
      break
    case 'leave':
      remote?.dispose()
      remotes.delete(msg.id)
      updateOnlineCount()
      setArenaTargetSize(msg.arena)
      break
    case 'spawn':
      remote?.spawn(toVec3(msg.p), toVec3(msg.d))
      break
    case 'state':
      remote?.setState(toVec3(msg.p), toVec3(msg.d), msg.s, msg.m)
      break
    case 'turn':
      remote?.turn(toVec3(msg.p), toVec3(msg.d), msg.s)
      break
    case 'die':
      remote?.die()
      break
    case 'scores':
      useGameStore().leaderboard = msg.scores
      break
    case 'sync':
      if (!remote) break
      if (msg.alive) remote.restore(msg.pts.map(toVec3), toVec3(msg.d), msg.s, msg.m)
      else remote.die()
      break
  }
}

// Send our full trail to a player who just joined (or to everyone, without `to`)
const sendSnapshot = (to?: string) => {
  if (!local) return
  const alive = useGameStore().isPlaying
  const playerStore = usePlayerStore()
  const points = local.trailManager.getPoints()
  if (points.length === 0) points.push(local.player.object.position)
  send({
    t: 'sync',
    to,
    alive,
    pts: points.map(toVec2),
    d: toVec2(local.player.direction),
    s: localSpeed(),
    m: playerStore.isMoving
  })
}

export const sendSpawn = () => {
  if (!local) return
  send({ t: 'spawn', p: toVec2(local.player.object.position), d: toVec2(local.player.direction) })
}

export const sendTurn = () => {
  if (!local) return
  send({ t: 'turn', p: toVec2(local.player.object.position), d: toVec2(local.player.direction), s: localSpeed() })
}

export const sendState = () => {
  if (!local) return
  send({
    t: 'state',
    p: toVec2(local.player.object.position),
    d: toVec2(local.player.direction),
    s: localSpeed(),
    m: usePlayerStore().isMoving
  })
}

// The final score rides along for the server's leaderboard
export const sendDie = () => {
  const gameStore = useGameStore()
  send({ t: 'die', score: Math.floor(gameStore.score), name: gameStore.playerName })
}

// Called every rendered frame
export const updateMultiplayer = (deltaTime: number) => {
  const now = performance.now()
  remotes.forEach((remote) => remote.update(now))

  stateTimer += deltaTime
  if (stateTimer >= STATE_INTERVAL) {
    stateTimer = 0
    if (useGameStore().isPlaying) sendState()
  }
}

export const getRemoteTrailBoxes = (): THREE.Box3[] => {
  const boxes: THREE.Box3[] = []
  remotes.forEach((remote) => {
    for (const segment of remote.trail.segments) boxes.push(segment.getBox())
  })
  return boxes
}

// Random spot with a clear runway ahead, heading toward the far side of the arena
export const pickSpawnPoint = () => {
  const range = getArenaHalfSize() * 0.8
  const obstacles = getRemoteTrailBoxes().map((box) => box.clone().expandByScalar(3))
  let position = new THREE.Vector3()
  let direction = new THREE.Vector3(0, 0, 1)

  for (let attempt = 0; attempt < 50; attempt++) {
    position = new THREE.Vector3((Math.random() * 2 - 1) * range, 0, (Math.random() * 2 - 1) * range)
    direction = Math.random() < 0.5
      ? new THREE.Vector3(position.x > 0 ? -1 : 1, 0, 0)
      : new THREE.Vector3(0, 0, position.z > 0 ? -1 : 1)

    const runwayClear = [0, 5, 10, 15, 20].every((distance) => {
      const point = position.clone().addScaledVector(direction, distance)
      return !obstacles.some((box) => box.containsPoint(point))
    })
    if (runwayClear) break
  }

  return { position, direction }
}
