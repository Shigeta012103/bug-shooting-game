<script setup lang="ts">
import StartScreen from './components/StartScreen.vue'
import GameBoard from './components/GameBoard.vue'
import ResultScreen from './components/ResultScreen.vue'
import { useGameStatus } from './composables/game/useGameMeta'
import { useStartCountdown } from './composables/game/useStartGame'

const status = useGameStatus()
const startCountdown = useStartCountdown()
</script>

<template>
  <main class="app">
    <StartScreen v-if="status === 'idle'" @start="startCountdown" />
    <GameBoard
      v-else-if="status === 'countdown' || status === 'playing' || status === 'cleared'"
    />
    <ResultScreen v-else @retry="startCountdown" />
  </main>
</template>

<style scoped>
.app {
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  display: flex;
  justify-content: center;
  padding: 20px;
}
</style>
