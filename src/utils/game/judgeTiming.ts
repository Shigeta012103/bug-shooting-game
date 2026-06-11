import type { JudgementKind } from '../../types/game'
import { SCORE_BY_KIND, TIMING_THRESHOLD } from '../../constants/game'

export function judgeProgress(progress: number): JudgementKind {
  const threshold = TIMING_THRESHOLD
  if (progress < threshold.falsePositive) return 'falsePositive'
  if (progress < threshold.early) return 'early'
  if (progress < threshold.perfectStart) return 'good'
  if (progress < threshold.perfectEnd) return 'perfect'
  if (progress < threshold.lateGood) return 'good'
  if (progress < threshold.late) return 'late'
  return 'tooLate'
}

export function scoreForKind(kind: JudgementKind): number {
  return SCORE_BY_KIND[kind]
}

export function calcProgress(elapsedMs: number, durationMs: number): number {
  if (durationMs <= 0) return 1
  const ratio = elapsedMs / durationMs
  return ratio < 0 ? 0 : ratio
}
