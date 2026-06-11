<script setup lang="ts">
import type { LeaderboardEntry } from '../types/game'

defineProps<{
  entries: LeaderboardEntry[]
  highlightAtMs: number | null
}>()
</script>

<template>
  <div class="leaderboard">
    <h2 class="leaderboard__title">SLO Leaderboard</h2>
    <p v-if="entries.length === 0" class="leaderboard__empty">まだ記録がありません</p>
    <ol v-else class="leaderboard__list">
      <li
        v-for="(entry, index) in entries"
        :key="entry.recordedAtMs"
        class="row"
        :class="{ 'row--me': entry.recordedAtMs === highlightAtMs }"
      >
        <span class="row__rank">{{ index + 1 }}</span>
        <span class="row__name">{{ entry.name }}</span>
        <span class="row__uptime">{{ entry.uptimePercent.toFixed(1) }}%</span>
        <span class="row__score">{{ entry.score }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.leaderboard {
  background: var(--bg-panel);
  border: 1px solid var(--grid-line);
  border-radius: 14px;
  padding: 16px 18px;
}

.leaderboard__title {
  font-size: 0.95rem;
  letter-spacing: 0.06em;
  color: var(--accent);
  margin-bottom: 10px;
}

.leaderboard__empty {
  color: var(--text-dim);
  font-size: 0.85rem;
}

.leaderboard__list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.row {
  display: grid;
  grid-template-columns: 28px 1fr auto auto;
  gap: 12px;
  align-items: baseline;
  padding: 5px 8px;
  border-radius: 8px;
  font-variant-numeric: tabular-nums;
}

.row--me {
  background: rgba(56, 189, 248, 0.14);
  outline: 1px solid var(--accent);
}

.row__rank {
  color: var(--text-dim);
  font-weight: 700;
}

.row__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row__uptime {
  color: var(--ok);
  font-size: 0.82rem;
}

.row__score {
  font-weight: 800;
}
</style>
