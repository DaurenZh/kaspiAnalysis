<template>
  <div class="analysis-section">
    <h3>Analyze Your Price</h3>
    <div class="add-form">
      <input
        v-model="analyzePrice"
        type="number"
        class="input"
        placeholder="Your price"
      />
      <button @click="runAnalysis(false)" class="btn btn-primary" :disabled="analyzing">
        {{ analyzing ? 'Analyzing...' : 'Basic Analysis' }}
      </button>
      <button @click="runAnalysis(true)" class="btn btn-secondary" :disabled="analyzing">
        {{ analyzing ? 'Analyzing...' : 'AI Analysis' }}
      </button>
    </div>
    
    <AnalysisResult v-if="analysisResult" :result="analysisResult" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import AnalysisResult from './AnalysisResult.vue'

const props = defineProps({
  productId: String
})

const api = axios.create({ baseURL: '/api', timeout: 60000 })
const analyzePrice = ref('')
const analyzing = ref(false)
const analysisResult = ref(null)

async function runAnalysis(useAI = false) {
  if (!analyzePrice.value) return
  
  analyzing.value = true
  try {
    const endpoint = useAI 
      ? `/merchants/${props.productId}/analyze/ai`
      : `/merchants/${props.productId}/analyze`
    
    const { data } = await api.post(endpoint, { price: analyzePrice.value })
    analysisResult.value = data
  } catch (err) {
    console.error(err)
  } finally {
    analyzing.value = false
  }
}
</script>

<style scoped>
.analysis-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 2px solid #e2e8f0;
}

.add-form {
  display: flex;
  gap: 10px;
  margin-top: 15px;
}

.add-form .input {
  flex: 1;
}
</style>