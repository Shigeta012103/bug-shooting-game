import { computed, type ComputedRef } from 'vue'
import { useGameState } from './internals/useGameState'
import { calcProgress, judgeProgress } from '../../utils/game/judgeTiming'
import { GRID_CELL_COUNT } from '../../constants/game'
import type { CellView } from '../../types/game'

export function useCellViews(): ComputedRef<CellView[]> {
  const state = useGameState()

  return computed(() => {
    const byCell = new Map(state.activeAlerts.map((alert) => [alert.cellIndex, alert]))

    return Array.from({ length: GRID_CELL_COUNT }, (_unused, index): CellView => {
      const alert = byCell.get(index)
      if (!alert) {
        return { index, isActive: false, status: 'idle', progress: 0, kind: null }
      }
      if (alert.status === 'down') {
        return { index, isActive: true, status: 'down', progress: 1, kind: 'incident' }
      }
      const progress = calcProgress(state.nowMs - alert.spawnedAtMs, alert.durationMs)
      return { index, isActive: true, status: 'pending', progress, kind: judgeProgress(progress) }
    })
  })
}
