import type { GamePhase, JudgementKind } from '../types/game'

export const GRID_COLS = 4
export const GRID_CELL_COUNT = 16
export const ROUND_DURATION_MS = 60_000
export const COUNTDOWN_START_SEC = 5
export const CLEARED_DISPLAY_MS = 1900

export const TIMING_THRESHOLD = {
  falsePositive: 0.4,
  early: 0.72,
  perfectStart: 0.86,
  perfectEnd: 1.06,
  lateGood: 1.2,
  late: 1.36,
  tooLate: 1.55,
} as const

export const DOWN_AT_PROGRESS = TIMING_THRESHOLD.tooLate

export const SCORE_BY_KIND: Record<JudgementKind, number> = {
  perfect: 100,
  good: 70,
  early: 40,
  late: 40,
  tooLate: -20,
  falsePositive: -20,
  incident: -50,
  resolved: 0,
}

export const JUDGEMENT_LABEL: Record<JudgementKind, string> = {
  perfect: 'PERFECT RECOVERY',
  good: 'GOOD',
  early: 'TOO EARLY',
  late: 'LATE',
  tooLate: 'TOO LATE',
  falsePositive: 'FALSE POSITIVE',
  incident: 'INCIDENT!',
  resolved: 'RESOLVED',
}

export const JUDGEMENT_MESSAGE: Record<JudgementKind, string> = {
  perfect: 'MTTR最小！',
  good: '惜しい、ほぼ完璧',
  early: '過剰対応…アラート疲れ気味',
  late: '対応遅れ…ヒヤリ',
  tooLate: '対応が遅すぎ・危険',
  falsePositive: '誤検知！オオカミ少年',
  incident: 'ダウンタイム発生',
  resolved: '復旧（ダウンタイム停止）',
}

export const JUDGEMENT_SHORT_LABEL: Record<JudgementKind, string> = {
  perfect: 'PERFECT',
  good: 'GOOD',
  early: 'EARLY',
  late: '遅い',
  tooLate: '遅すぎ',
  falsePositive: '誤検知',
  incident: 'DOWN',
  resolved: '復旧',
}

export const CELL_FEEDBACK_DURATION_MS = 800

export const DOWN_PENALTY_PER_SEC = 30
export const DOWN_DURATION_MS = 3000

export const ALERT_DURATION_MS = 2000

export const GAME_PHASES: GamePhase[] = [
  { untilMs: 10_000, spawnIntervalMs: 1600, name: '平常運用' },
  { untilMs: 25_000, spawnIntervalMs: 1000, name: '負荷上昇' },
  { untilMs: 45_000, spawnIntervalMs: 600, name: 'インシデント多発' },
  { untilMs: ROUND_DURATION_MS, spawnIntervalMs: 400, name: 'カスケード障害' },
]

export const LEADERBOARD_STORAGE_KEY = 'irr-leaderboard'
export const LEADERBOARD_MAX_ENTRIES = 10
