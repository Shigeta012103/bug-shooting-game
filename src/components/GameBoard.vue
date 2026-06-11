<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import AlertCell from './AlertCell.vue'
import { useCellViews } from '../composables/game/useCellViews'
import { useTapCell } from '../composables/game/useTapCell'
import { useBeginPlay, useFinishGame } from '../composables/game/useStartGame'
import { useGameState } from '../composables/game/internals/useGameState'
import {
  useCurrentPhaseName,
  useGameStatus,
  useRemainingSec,
} from '../composables/game/useGameMeta'
import { CLEARED_DISPLAY_MS, COUNTDOWN_START_SEC, GRID_COLS } from '../constants/game'
import gameBg from '../assets/game-bg.webp'

const state = useGameState()
const cellViews = useCellViews()
const tapCell = useTapCell()
const beginPlay = useBeginPlay()
const finishGame = useFinishGame()
const status = useGameStatus()
const remainingSec = useRemainingSec()
const phaseName = useCurrentPhaseName()

const isMopUp = computed(() => status.value === 'playing' && remainingSec.value === 0)
const remainingAlerts = computed(() => state.activeAlerts.length)

const comboClass = computed(() => ({
  'hud__combo--on': state.combo >= 2,
  'hud__combo--warm': state.combo >= 5,
  'hud__combo--hot': state.combo >= 10,
}))

const countdownValue = ref(COUNTDOWN_START_SEC)
let countdownTimer = 0

function runCountdown(): void {
  countdownValue.value = COUNTDOWN_START_SEC
  countdownTimer = window.setInterval(() => {
    countdownValue.value -= 1
    if (countdownValue.value > 0) return
    window.clearInterval(countdownTimer)
    countdownTimer = 0
    beginPlay()
  }, 1000)
}

runCountdown()

let clearedTimer = 0
watch(status, (current) => {
  if (current !== 'cleared') return
  clearedTimer = window.setTimeout(finishGame, CLEARED_DISPLAY_MS)
})

onBeforeUnmount(() => {
  if (countdownTimer) window.clearInterval(countdownTimer)
  if (clearedTimer) window.clearTimeout(clearedTimer)
})
</script>

<template>
  <div class="board" :style="{ backgroundImage: `url(${gameBg})` }">
    <div class="board__inner">
    <header class="hud">
      <div class="hud__item">
        <span class="hud__label">SCORE</span>
        <span class="hud__score">{{ Math.round(state.score) }}</span>
      </div>
      <div class="hud__item hud__item--center">
        <template v-if="isMopUp">
          <span class="hud__phase hud__phase--mopup">全件対応せよ</span>
          <span class="hud__time hud__time--low">残{{ remainingAlerts }}<small>件</small></span>
        </template>
        <template v-else>
          <span class="hud__phase">{{ phaseName }}</span>
          <span class="hud__time" :class="{ 'hud__time--low': remainingSec <= 10 }">
            {{ remainingSec }}<small>s</small>
          </span>
        </template>
      </div>
      <div class="hud__item hud__item--right">
        <span class="hud__label">COMBO</span>
        <span :key="state.combo" class="hud__combo" :class="comboClass">
          ×{{ state.combo }}
        </span>
      </div>
    </header>

    <div class="grid-wrap">
      <div class="grid" :style="{ gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)` }">
        <AlertCell
          v-for="cell in cellViews"
          :key="cell.index"
          :cell="cell"
          :last-judgement="state.lastJudgement"
          @tap="tapCell"
        />
      </div>

      <div v-if="status === 'countdown'" class="countdown" aria-live="assertive">
        <p class="countdown__title">タイミングを合わせてタップ！</p>
        <p class="countdown__hint">リングが緑になった瞬間が Perfect</p>
        <p class="countdown__num">{{ countdownValue }}</p>
      </div>

      <div v-if="status === 'cleared'" class="cleared" aria-live="assertive">
        <p class="cleared__title">対応完了！</p>
        <p class="cleared__sub">全インシデント収束 — シフトお疲れさまでした</p>
      </div>
    </div>
    </div>
  </div>
</template>

<style scoped>
.board {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: var(--app-max-width);
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.board__inner {
  position: relative;
  z-index: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 16px;
  border-radius: 18px;
  background: var(--bg);
  border: 1px solid var(--grid-line);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
}

.hud {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 12px 18px;
  background: var(--bg-panel);
  border: 1px solid var(--grid-line);
  border-radius: 14px;
}

.hud__item {
  display: flex;
  flex-direction: column;
}
.hud__item--center {
  align-items: center;
}
.hud__item--right {
  align-items: flex-end;
}

.hud__label {
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  color: var(--text-dim);
}

.hud__score {
  font-size: 1.7rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.hud__phase {
  font-size: 0.72rem;
  color: var(--accent);
  letter-spacing: 0.04em;
}
.hud__phase--mopup {
  color: var(--danger);
  font-weight: 800;
}

.hud__time {
  font-size: 1.7rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.hud__time small {
  font-size: 0.8rem;
  color: var(--text-dim);
}
.hud__time--low {
  color: var(--danger);
}

.hud__combo {
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
  transform-origin: right center;
}
.hud__combo--on {
  color: var(--perfect);
  animation: combo-pop 0.22s ease-out;
}
.hud__combo--warm {
  color: var(--warn);
  font-size: 1.7rem;
}
.hud__combo--hot {
  color: var(--danger);
  font-size: 2rem;
  text-shadow: 0 0 14px rgba(248, 113, 113, 0.7);
}

@keyframes combo-pop {
  0% {
    transform: scale(1.6);
  }
  100% {
    transform: scale(1);
  }
}

.grid-wrap {
  position: relative;
}

.grid {
  display: grid;
  gap: 10px;
}

.countdown {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(10, 14, 26, 0.86);
  border-radius: 16px;
  text-align: center;
}

.countdown__title {
  font-size: 1.05rem;
  color: var(--accent);
}

.countdown__hint {
  font-size: 0.82rem;
  color: var(--text-dim);
  padding: 0 24px;
}

.countdown__num {
  font-size: 5rem;
  font-weight: 800;
  line-height: 1;
}

.cleared {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(10, 14, 26, 0.9);
  border-radius: 16px;
  text-align: center;
  animation: cleared-in 0.3s ease-out;
}

.cleared__title {
  font-size: 2.6rem;
  font-weight: 800;
  color: var(--ok);
  text-shadow: 0 0 22px rgba(52, 211, 153, 0.6);
}

.cleared__sub {
  font-size: 0.88rem;
  color: var(--text-dim);
  padding: 0 24px;
}

@keyframes cleared-in {
  from {
    opacity: 0;
    transform: scale(0.96);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
