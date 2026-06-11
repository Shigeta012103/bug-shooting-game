import { reactive } from 'vue'
import type { ActiveAlert, GameStatus, Judgement } from '../../../types/game'

interface GameStateData {
  status: GameStatus
  startedAtMs: number
  nowMs: number
  score: number
  combo: number
  maxCombo: number
  perfectCount: number
  falsePositiveCount: number
  incidentCount: number
  spawnedCount: number
  activeAlerts: ActiveAlert[]
  lastJudgement: Judgement | null
}

const state = reactive<GameStateData>({
  status: 'idle',
  startedAtMs: 0,
  nowMs: 0,
  score: 0,
  combo: 0,
  maxCombo: 0,
  perfectCount: 0,
  falsePositiveCount: 0,
  incidentCount: 0,
  spawnedCount: 0,
  activeAlerts: [],
  lastJudgement: null,
})

export function useGameState(): GameStateData {
  return state
}
