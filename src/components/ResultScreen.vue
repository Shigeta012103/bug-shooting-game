<script setup lang="ts">
import { computed, ref } from 'vue'
import Leaderboard from './Leaderboard.vue'
import { useResult } from '../composables/game/useResult'
import { useLeaderboardEntries, useSubmitScore } from '../composables/game/useLeaderboard'
import { titleForResult } from '../utils/game/title'

const emit = defineEmits<{ retry: [] }>()

const result = useResult()
const entries = useLeaderboardEntries()
const submitScore = useSubmitScore()

const playerName = ref('')
const submitted = ref(false)
const myRecordedAtMs = ref<number | null>(null)
const myRank = ref<number | null>(null)

const title = computed(() => titleForResult(result.value.uptimePercent))

function handleSubmit(): void {
  if (submitted.value) return
  const recordedAtMs = Date.now()
  const rank = submitScore({
    name: playerName.value.trim() || 'NoName',
    score: result.value.score,
    uptimePercent: result.value.uptimePercent,
    recordedAtMs,
  })
  myRecordedAtMs.value = recordedAtMs
  myRank.value = rank
  submitted.value = true
}
</script>

<template>
  <div class="result">
    <section class="summary">
      <p class="summary__head">SHIFT REPORT</p>
      <p class="summary__title">{{ title }}</p>
      <p class="summary__score">{{ result.score }}<small>pts</small></p>

      <dl class="stats">
        <div class="stat">
          <dt>Uptime</dt>
          <dd class="stat--ok">{{ result.uptimePercent.toFixed(2) }}%</dd>
        </div>
        <div class="stat">
          <dt>Perfect Recovery</dt>
          <dd>{{ result.perfectCount }}</dd>
        </div>
        <div class="stat">
          <dt>Max Combo</dt>
          <dd>×{{ result.maxCombo }}</dd>
        </div>
        <div class="stat">
          <dt>誤検知</dt>
          <dd class="stat--warn">{{ result.falsePositiveCount }}</dd>
        </div>
        <div class="stat">
          <dt>障害発生</dt>
          <dd class="stat--danger">{{ result.incidentCount }}</dd>
        </div>
      </dl>

      <form v-if="!submitted" class="entry" @submit.prevent="handleSubmit">
        <label class="entry__label" for="player-name">ニックネーム</label>
        <div class="entry__row">
          <input
            id="player-name"
            v-model="playerName"
            class="entry__input"
            type="text"
            maxlength="12"
            placeholder="NoName"
            autocomplete="off"
          />
          <button class="btn btn--primary" type="submit">記録する</button>
        </div>
      </form>

      <div v-else class="ranked">
        <p class="ranked__text">あなたの順位: <strong>{{ myRank }}位</strong></p>
        <button class="btn btn--primary" type="button" @click="emit('retry')">
          もう一度プレイ
        </button>
      </div>
    </section>

    <Leaderboard :entries="entries" :highlight-at-ms="myRecordedAtMs" />
  </div>
</template>

<style scoped>
.result {
  width: min(92vw, 560px);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.summary {
  background: var(--bg-panel);
  border: 1px solid var(--grid-line);
  border-radius: 14px;
  padding: 22px;
  text-align: center;
}

.summary__head {
  font-size: 0.66rem;
  letter-spacing: 0.16em;
  color: var(--text-dim);
}

.summary__title {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--accent);
  margin: 4px 0 6px;
}

.summary__score {
  font-size: 3rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.summary__score small {
  font-size: 1rem;
  color: var(--text-dim);
  margin-left: 4px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
  gap: 8px;
  margin: 18px 0;
}

.stat {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
  padding: 8px 6px;
}
.stat dt {
  font-size: 0.66rem;
  color: var(--text-dim);
}
.stat dd {
  font-size: 1.25rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.stat--ok {
  color: var(--ok);
}
.stat--warn {
  color: var(--warn);
}
.stat--danger {
  color: var(--danger);
}

.entry__label {
  display: block;
  font-size: 0.72rem;
  color: var(--text-dim);
  margin-bottom: 6px;
  text-align: left;
}

.entry__row {
  display: flex;
  gap: 8px;
}

.entry__input {
  flex: 1;
  padding: 11px 14px;
  border-radius: 10px;
  border: 1px solid var(--grid-line);
  background: var(--bg);
  color: var(--text);
  font-size: 1rem;
}
.entry__input:focus {
  outline: 2px solid var(--accent);
}

.ranked {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}
.ranked__text {
  font-size: 1.05rem;
}
.ranked__text strong {
  color: var(--perfect);
  font-size: 1.3rem;
}

.btn {
  border: none;
  border-radius: 10px;
  padding: 11px 22px;
  font-size: 1rem;
  font-weight: 700;
  color: #04121f;
  background: var(--accent);
  transition: filter 0.15s;
}
.btn:hover {
  filter: brightness(1.1);
}
</style>
