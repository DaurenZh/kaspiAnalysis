<template>
  <div v-if="cronInfo" class="countdown-box">
    <div class="countdown-header">Next Scheduled Analysis</div>
    <div class="countdown-time">{{ timeLeft }}</div>
    <div class="countdown-details">
      <div class="server-info">Server started: {{ formatDate(cronInfo.serverStartTime) }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  cronInfo: Object
})

const now = ref(new Date())
let interval = null

const nextRunDate = computed(() => {
  if (!props.cronInfo) return null
  return new Date(props.cronInfo.nextRun)
})

const timeLeft = computed(() => {
  if (!nextRunDate.value) return '--:--:--'
  
  const diff = nextRunDate.value - now.value
  if (diff <= 0) return 'Running soon...'
  
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

const formatNextRun = computed(() => {
  if (!nextRunDate.value) return ''
  return nextRunDate.value.toLocaleString('ru-RU')
})

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('ru-RU')
}

onMounted(() => {
  interval = setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onUnmounted(() => {
  if (interval) clearInterval(interval)
})
</script>

<style scoped>
.countdown-box {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  margin-bottom: 20px;
}

.countdown-header {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 10px;
}

.countdown-time {
  font-size: 48px;
  font-weight: 700;
  font-family: 'Courier New', monospace;
  margin-bottom: 15px;
}

.countdown-details {
  font-size: 14px;
  opacity: 0.9;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.server-info {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255,255,255,0.3);
  font-size: 12px;
  opacity: 0.7;
}
</style>