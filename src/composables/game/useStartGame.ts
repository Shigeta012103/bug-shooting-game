import { useGameState } from './internals/useGameState'
import { useGameLoop } from './useGameLoop'

export function useResetGame(): () => void {
  const state = useGameState()
  return () => {
    state.status = 'idle'
    state.startedAtMs = 0
    state.nowMs = 0
    state.score = 0
    state.combo = 0
    state.maxCombo = 0
    state.perfectCount = 0
    state.falsePositiveCount = 0
    state.incidentCount = 0
    state.spawnedCount = 0
    state.activeAlerts = []
    state.lastJudgement = null
  }
}

export function useStartCountdown(): () => void {
  const state = useGameState()
  const resetGame = useResetGame()
  return () => {
    resetGame()
    state.status = 'countdown'
  }
}

export function useFinishGame(): () => void {
  const state = useGameState()
  return () => {
    state.status = 'finished'
  }
}

export function useBeginPlay(): () => void {
  const state = useGameState()
  const { start } = useGameLoop()
  return () => {
    const now = performance.now()
    state.startedAtMs = now
    state.nowMs = now
    state.status = 'playing'
    start()
  }
}
