import type { GamePhase } from '../../types/game'
import { GAME_PHASES } from '../../constants/game'

export function phaseForElapsed(elapsedMs: number): GamePhase {
  for (const phase of GAME_PHASES) {
    if (elapsedMs < phase.untilMs) return phase
  }
  return GAME_PHASES[GAME_PHASES.length - 1]
}

export function isCascadePhase(elapsedMs: number): boolean {
  return phaseForElapsed(elapsedMs).name === 'カスケード障害'
}
