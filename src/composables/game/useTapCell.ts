import { useGameState } from './internals/useGameState'
import { calcProgress, judgeProgress, scoreForKind } from '../../utils/game/judgeTiming'
import type { ActiveAlert, JudgementKind } from '../../types/game'

const COMBO_BREAKING_KINDS: ReadonlySet<JudgementKind> = new Set<JudgementKind>([
  'falsePositive',
  'tooLate',
  'incident',
])

export function useTapCell(): (cellIndex: number) => void {
  const state = useGameState()

  return (cellIndex: number) => {
    if (state.status !== 'playing') return

    const alert = state.activeAlerts.find((candidate) => candidate.cellIndex === cellIndex)
    if (!alert) return

    if (alert.status === 'down') {
      resolveDownAlert(state, alert)
      return
    }

    const progress = calcProgress(performance.now() - alert.spawnedAtMs, alert.durationMs)
    const kind = judgeProgress(progress)
    applyJudgement(state, alert, kind)
  }
}

function resolveDownAlert(state: ReturnType<typeof useGameState>, alert: ActiveAlert): void {
  state.activeAlerts = state.activeAlerts.filter((candidate) => candidate.id !== alert.id)
  state.lastJudgement = { id: alert.id, kind: 'resolved', score: 0, cellIndex: alert.cellIndex }
}

function applyJudgement(
  state: ReturnType<typeof useGameState>,
  alert: ActiveAlert,
  kind: JudgementKind,
): void {
  const score = scoreForKind(kind)
  state.score += score
  state.activeAlerts = state.activeAlerts.filter((candidate) => candidate.id !== alert.id)

  if (kind === 'perfect') state.perfectCount += 1
  if (kind === 'falsePositive') state.falsePositiveCount += 1

  if (COMBO_BREAKING_KINDS.has(kind)) {
    state.combo = 0
  } else {
    state.combo += 1
    state.maxCombo = Math.max(state.maxCombo, state.combo)
  }

  state.lastJudgement = { id: alert.id, kind, score, cellIndex: alert.cellIndex }
}
