<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { CellView, Judgement, JudgementKind } from '../types/game'
import { CELL_FEEDBACK_DURATION_MS, JUDGEMENT_SHORT_LABEL } from '../constants/game'

const props = defineProps<{ cell: CellView; lastJudgement: Judgement | null }>()
const emit = defineEmits<{ tap: [cellIndex: number] }>()

const RING_RADIUS = 38
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const KIND_COLOR: Record<JudgementKind, string> = {
  perfect: 'var(--perfect)',
  good: 'var(--good)',
  early: 'var(--warn)',
  late: 'var(--warn)',
  tooLate: 'var(--danger)',
  falsePositive: 'var(--danger)',
  incident: 'var(--danger)',
  resolved: 'var(--accent)',
}

const ringProgress = computed(() => Math.min(props.cell.progress, 1))
const dashOffset = computed(() => RING_CIRCUMFERENCE * ringProgress.value)

const ringColor = computed(() => KIND_COLOR[props.cell.kind ?? 'good'])

const isPerfectWindow = computed(
  () => props.cell.status === 'pending' && props.cell.kind === 'perfect',
)
const isDown = computed(() => props.cell.status === 'down')

interface CellFeedback {
  id: number
  kind: Judgement['kind']
  label: string
  scoreText: string
}

const feedback = ref<CellFeedback | null>(null)
let feedbackTimer = 0

watch(
  () => props.lastJudgement,
  (judgement) => {
    if (!judgement || judgement.cellIndex !== props.cell.index) return
    feedback.value = {
      id: judgement.id,
      kind: judgement.kind,
      label: JUDGEMENT_SHORT_LABEL[judgement.kind],
      scoreText: formatScore(judgement.score),
    }
    window.clearTimeout(feedbackTimer)
    feedbackTimer = window.setTimeout(() => {
      feedback.value = null
    }, CELL_FEEDBACK_DURATION_MS)
  },
)

onBeforeUnmount(() => {
  if (feedbackTimer) window.clearTimeout(feedbackTimer)
})

function formatScore(score: number): string {
  if (score === 0) return ''
  return score > 0 ? `+${score}` : `${score}`
}

function handleTap(): void {
  if (!props.cell.isActive) return
  emit('tap', props.cell.index)
}
</script>

<template>
  <button
    class="cell"
    :class="{ 'cell--active': cell.isActive, 'cell--perfect': isPerfectWindow, 'cell--down': isDown }"
    type="button"
    :aria-label="
      isDown
        ? `サービス${cell.index + 1} 障害発生中・復旧`
        : cell.isActive
          ? `サービス${cell.index + 1} アラート対応`
          : `サービス${cell.index + 1}`
    "
    @pointerdown="handleTap"
  >
    <span v-if="isDown" class="cell__down">DOWN</span>

    <template v-else-if="cell.isActive">
      <svg class="ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="ring__track" cx="50" cy="50" :r="RING_RADIUS" />
        <circle
          class="ring__progress"
          cx="50"
          cy="50"
          :r="RING_RADIUS"
          :stroke="ringColor"
          :stroke-dasharray="RING_CIRCUMFERENCE"
          :stroke-dashoffset="dashOffset"
        />
      </svg>
      <span class="cell__core" :style="{ background: ringColor }" />
    </template>

    <div
      v-if="feedback"
      :key="feedback.id"
      class="cell__fb"
      :class="`cell__fb--${feedback.kind}`"
    >
      <span class="cell__fb-label">{{ feedback.label }}</span>
      <span v-if="feedback.scoreText" class="cell__fb-score">{{ feedback.scoreText }}</span>
    </div>
  </button>
</template>

<style scoped>
.cell {
  position: relative;
  aspect-ratio: 1;
  border: 1px solid var(--grid-line);
  border-radius: 14px;
  background: var(--bg-panel);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-dim);
  overflow: hidden;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.cell--active {
  border-color: rgba(248, 113, 113, 0.4);
}

.cell--perfect {
  box-shadow: 0 0 0 2px var(--perfect), 0 0 22px rgba(74, 222, 128, 0.6);
  animation: perfect-pulse 0.4s ease-in-out infinite alternate;
}

@keyframes perfect-pulse {
  to {
    box-shadow: 0 0 0 3px var(--perfect), 0 0 30px rgba(74, 222, 128, 0.95);
  }
}

.cell--down {
  border-color: var(--danger);
  animation: down-blink 0.45s steps(1, end) infinite;
}

@keyframes down-blink {
  0%,
  49% {
    background: rgba(248, 113, 113, 0.32);
    box-shadow: 0 0 0 2px var(--danger), 0 0 24px rgba(248, 113, 113, 0.6);
  }
  50%,
  100% {
    background: var(--bg-panel);
    box-shadow: none;
  }
}

.ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.ring__track {
  fill: none;
  stroke: var(--grid-line);
  stroke-width: 6;
}

.ring__progress {
  fill: none;
  stroke-width: 6;
  stroke-linecap: round;
  transition: stroke 0.1s linear;
}

.cell__core {
  width: 26%;
  height: 26%;
  border-radius: 50%;
  filter: drop-shadow(0 0 8px currentColor);
}

.cell__down {
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--danger);
}

.cell__fb {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  z-index: 5;
  pointer-events: none;
  color: var(--text);
  animation: fb-pop 0.8s ease-out forwards;
}

.cell__fb-label {
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.cell__fb-score {
  font-size: 1.05rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.cell__fb--perfect {
  color: var(--perfect);
}
.cell__fb--good {
  color: var(--good);
}
.cell__fb--early,
.cell__fb--late {
  color: var(--warn);
}
.cell__fb--falsePositive,
.cell__fb--tooLate,
.cell__fb--incident {
  color: var(--danger);
}
.cell__fb--resolved {
  color: var(--accent);
}

@keyframes fb-pop {
  0% {
    opacity: 0;
    transform: translateY(6px) scale(0.9);
  }
  18% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  70% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-12px);
  }
}
</style>
