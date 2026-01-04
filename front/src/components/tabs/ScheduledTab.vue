<template>
  <div class="card">
    <div class="card-header">
      <h2>Scheduled Analyses</h2>
      <button @click="triggerFullAnalysis" class="btn btn-primary" :disabled="triggering">
        {{ triggering ? 'Running...' : 'Run Full Analysis' }}
      </button>
    </div>

    <CountdownTimer :cronInfo="cronInfo" />

    <AnalysesList 
      :analyses="scheduledAnalyses"
      :loading="loading"
      @view="viewAnalysis"
      @download="downloadAnalysis"
    />

    <AnalysisModal 
      v-if="viewingAnalysis"
      :data="viewingAnalysis"
      @close="viewingAnalysis = null"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import AnalysesList from '../analysis/AnalysesList.vue'
import AnalysisModal from '../analysis/AnalysisModal.vue'
import CountdownTimer from '../analysis/CountdownTimer.vue'

const api = axios.create({ baseURL: '/api', timeout: 60000 })

const scheduledAnalyses = ref([])
const loading = ref(false)
const triggering = ref(false)
const viewingAnalysis = ref(null)
const cronInfo = ref(null)

async function loadCronInfo() {
  try {
    const { data } = await api.get('/admin/cron-info')
    cronInfo.value = data
  } catch (err) {
    console.error('Failed to load cron info:', err)
  }
}

async function loadScheduledAnalyses() {
  loading.value = true
  try {
    const { data } = await api.get('/analyses/scheduled')
    scheduledAnalyses.value = data.analyses || []
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function triggerFullAnalysis() {
  triggering.value = true
  try {
    await api.post('/admin/trigger-analysis')
    await loadScheduledAnalyses()
    await loadCronInfo()
    alert('Analysis completed successfully!')
  } catch (err) {
    alert('Analysis failed: ' + err.message)
  } finally {
    triggering.value = false
  }
}

async function viewAnalysis(filename) {
  try {
    const { data } = await api.get(`/analyses/view/${encodeURIComponent(filename)}`)
    viewingAnalysis.value = data
  } catch (err) {
    alert('Failed to load analysis')
  }
}

function downloadAnalysis(filename) {
  window.open(`/api/analyses/download/${encodeURIComponent(filename)}`, '_blank')
}

onMounted(() => {
  loadCronInfo()
  loadScheduledAnalyses()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}
</style>