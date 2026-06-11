import { useGameState } from './internals/useGameState'
import { calcProgress } from '../../utils/game/judgeTiming'
import { phaseForElapsed } from '../../utils/game/difficulty'
import type { ActiveAlert } from '../../types/game'
import {
  ALERT_DURATION_MS,
  DOWN_AT_PROGRESS,
  DOWN_DURATION_MS,
  DOWN_PENALTY_PER_SEC,
  GRID_CELL_COUNT,
  ROUND_DURATION_MS,
  SCORE_BY_KIND,
} from '../../constants/game'

let rafId = 0
let nextSpawnAtMs = 0
let alertSeq = 0
let lastTickMs = 0

type State = ReturnType<typeof useGameState>

export function useGameLoop(): { start: () => void; stop: () => void } {
  return { start, stop }
}

function start(): void {
  nextSpawnAtMs = 0
  alertSeq = 0
  lastTickMs = 0
  rafId = requestAnimationFrame(tick)
}

function stop(): void {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = 0
}

function tick(): void {
  const state = useGameState()
  const now = performance.now()
  const deltaMs = lastTickMs ? now - lastTickMs : 0
  lastTickMs = now
  state.nowMs = now
  const elapsedMs = now - state.startedAtMs
  const isRoundOver = elapsedMs >= ROUND_DURATION_MS

  advanceAlerts(state, deltaMs)

  if (!isRoundOver) {
    maybeSpawn(state, elapsedMs)
  } else if (state.activeAlerts.length === 0) {
    completeRound(state)
    return
  }

  rafId = requestAnimationFrame(tick)
}

function completeRound(state: State): void {
  stop()
  state.status = 'cleared'
}

function advanceAlerts(state: State, deltaMs: number): void {
  const survivors: ActiveAlert[] = []
  for (const alert of state.activeAlerts) {
    if (alert.status === 'down') {
      if (keepDownAlert(state, alert, deltaMs)) survivors.push(alert)
      continue
    }
    const progress = calcProgress(state.nowMs - alert.spawnedAtMs, alert.durationMs)
    if (progress < DOWN_AT_PROGRESS) {
      survivors.push(alert)
      continue
    }
    triggerIncident(state, alert)
    survivors.push(alert)
  }
  state.activeAlerts = survivors
}

function keepDownAlert(state: State, alert: ActiveAlert, deltaMs: number): boolean {
  const downSinceMs = alert.downSinceMs ?? state.nowMs
  if (state.nowMs - downSinceMs >= DOWN_DURATION_MS) return false
  state.score -= DOWN_PENALTY_PER_SEC * (deltaMs / 1000)
  return true
}

function triggerIncident(state: State, alert: ActiveAlert): void {
  alert.status = 'down'
  alert.downSinceMs = state.nowMs
  state.incidentCount += 1
  state.combo = 0
  state.score += SCORE_BY_KIND.incident
  state.lastJudgement = {
    id: alert.id,
    kind: 'incident',
    score: SCORE_BY_KIND.incident,
    cellIndex: alert.cellIndex,
  }
}

function maybeSpawn(state: State, elapsedMs: number): void {
  if (state.nowMs < nextSpawnAtMs) return
  const phase = phaseForElapsed(elapsedMs)
  spawnAlert(state)
  nextSpawnAtMs = state.nowMs + phase.spawnIntervalMs
}

function spawnAlert(state: State): void {
  const occupied = new Set(state.activeAlerts.map((alert) => alert.cellIndex))
  const freeCells: number[] = []
  for (let index = 0; index < GRID_CELL_COUNT; index += 1) {
    if (!occupied.has(index)) freeCells.push(index)
  }
  if (freeCells.length === 0) return

  const cellIndex = freeCells[Math.floor(Math.random() * freeCells.length)]
  alertSeq += 1
  state.activeAlerts.push({
    id: alertSeq,
    cellIndex,
    spawnedAtMs: state.nowMs,
    durationMs: ALERT_DURATION_MS,
    status: 'pending',
    downSinceMs: null,
  })
  state.spawnedCount += 1
}
