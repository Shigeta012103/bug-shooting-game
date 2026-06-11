export type GamePhaseName = '平常運用' | '負荷上昇' | 'インシデント多発' | 'カスケード障害'

export interface GamePhase {
  untilMs: number
  spawnIntervalMs: number
  name: GamePhaseName
}

export type JudgementKind =
  | 'perfect'
  | 'good'
  | 'early'
  | 'late'
  | 'tooLate'
  | 'falsePositive'
  | 'incident'
  | 'resolved'

export type AlertStatus = 'pending' | 'down'

export interface Judgement {
  id: number
  kind: JudgementKind
  score: number
  cellIndex: number
}

export interface ActiveAlert {
  id: number
  cellIndex: number
  spawnedAtMs: number
  durationMs: number
  status: AlertStatus
  downSinceMs: number | null
}

export type GameStatus = 'idle' | 'countdown' | 'playing' | 'cleared' | 'finished'

export interface CellView {
  index: number
  isActive: boolean
  status: AlertStatus | 'idle'
  progress: number
  kind: JudgementKind | null
}

export interface GameResult {
  score: number
  uptimePercent: number
  perfectCount: number
  maxCombo: number
  falsePositiveCount: number
  incidentCount: number
}

export interface LeaderboardEntry {
  name: string
  score: number
  uptimePercent: number
  recordedAtMs: number
}
