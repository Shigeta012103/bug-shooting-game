import { computed, type ComputedRef } from 'vue'
import { useGameState } from './internals/useGameState'
import { phaseForElapsed } from '../../utils/game/difficulty'
import { ROUND_DURATION_MS } from '../../constants/game'
import type { GamePhaseName, GameStatus } from '../../types/game'

export function useElapsedMs(): ComputedRef<number> {
  const state = useGameState()
  return computed(() => Math.max(0, state.nowMs - state.startedAtMs))
}

export function useRemainingSec(): ComputedRef<number> {
  const elapsedMs = useElapsedMs()
  return computed(() => Math.max(0, Math.ceil((ROUND_DURATION_MS - elapsedMs.value) / 1000)))
}

export function useCurrentPhaseName(): ComputedRef<GamePhaseName> {
  const elapsedMs = useElapsedMs()
  return computed(() => phaseForElapsed(elapsedMs.value).name)
}

export function useGameStatus(): ComputedRef<GameStatus> {
  const state = useGameState()
  return computed(() => state.status)
}
