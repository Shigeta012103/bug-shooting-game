import { ref, type Ref } from 'vue'
import {
  appendToLeaderboard,
  loadLeaderboard,
  rankOfScore,
} from '../../utils/game/leaderboard'
import type { LeaderboardEntry } from '../../types/game'

const entries = ref<LeaderboardEntry[]>(loadLeaderboard())

export function useLeaderboardEntries(): Ref<LeaderboardEntry[]> {
  return entries
}

export function useSubmitScore(): (entry: LeaderboardEntry) => number {
  return (entry: LeaderboardEntry) => {
    entries.value = appendToLeaderboard(entry, entries.value)
    return rankOfScore(entry.score, entries.value)
  }
}
