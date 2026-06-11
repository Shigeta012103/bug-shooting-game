import { computed, type ComputedRef } from 'vue'
import { useGameState } from './internals/useGameState'
import type { GameResult } from '../../types/game'

export function useResult(): ComputedRef<GameResult> {
  const state = useGameState()

  return computed(() => ({
    score: Math.round(state.score),
    uptimePercent: calcUptimePercent(state.incidentCount, state.spawnedCount),
    perfectCount: state.perfectCount,
    maxCombo: state.maxCombo,
    falsePositiveCount: state.falsePositiveCount,
    incidentCount: state.incidentCount,
  }))
}

function calcUptimePercent(incidentCount: number, spawnedCount: number): number {
  if (spawnedCount <= 0) return 100
  const uptime = (1 - incidentCount / spawnedCount) * 100
  return Math.round(uptime * 100) / 100
}
