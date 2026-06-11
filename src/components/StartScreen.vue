<script setup lang="ts">
import titleBg from '../assets/title-bg.webp'

const emit = defineEmits<{ start: [] }>()
</script>

<template>
  <div class="start" :style="{ backgroundImage: `url(${titleBg})` }">
    <button class="start__btn" type="button" @click="emit('start')">
      ゲームスタート
    </button>
  </div>
</template>

<style scoped>
.start {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: var(--app-max-width);
  background-position: center top;
  background-size: cover;
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  overflow: hidden;
}

.start__btn {
  margin-bottom: 7vh;
  border: none;
  border-radius: 12px;
  padding: 16px 48px;
  font-size: 1.3rem;
  font-weight: 800;
  color: #04121f;
  background: var(--accent);
  box-shadow: 0 6px 26px rgba(0, 0, 0, 0.6), 0 0 0 3px rgba(255, 255, 255, 0.18);
  transition: filter 0.15s, transform 0.1s;
}
.start__btn:hover {
  filter: brightness(1.1);
}
.start__btn:active {
  transform: translateY(1px);
}
</style>
