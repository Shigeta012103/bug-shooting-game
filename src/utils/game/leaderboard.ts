import type { LeaderboardEntry } from '../../types/game'
import { LEADERBOARD_MAX_ENTRIES, LEADERBOARD_STORAGE_KEY } from '../../constants/game'

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isLeaderboardEntry)
  } catch {
    return []
  }
}

export function appendToLeaderboard(
  entry: LeaderboardEntry,
  current: LeaderboardEntry[],
): LeaderboardEntry[] {
  const next = [...current, entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, LEADERBOARD_MAX_ENTRIES)
  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(next))
  } catch {
    return next
  }
  return next
}

export function rankOfScore(score: number, entries: LeaderboardEntry[]): number {
  const higherCount = entries.filter((entry) => entry.score > score).length
  return higherCount + 1
}

function isLeaderboardEntry(value: unknown): value is LeaderboardEntry {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.name === 'string' &&
    typeof candidate.score === 'number' &&
    typeof candidate.uptimePercent === 'number' &&
    typeof candidate.recordedAtMs === 'number'
  )
}
