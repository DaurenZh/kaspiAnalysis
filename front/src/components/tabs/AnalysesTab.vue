<template>
  <div class="card">
    <h2>Product Analyses</h2>
    <AnalysesFilter 
      :products="products"
      v-model:productId="productId"
      v-model:type="analysisType"
      @filter="loadAnalyses"
    />
    <AnalysesList 
      :analyses="analyses"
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
import AnalysesFilter from '../analysis/AnalysesFilter.vue'
import AnalysesList from '../analysis/AnalysesList.vue'
import AnalysisModal from '../analysis/AnalysisModal.vue'

const api = axios.create({ baseURL: '/api', timeout: 60000 })

const products = ref([])
const productId = ref('')
const analysisType = ref('')
const analyses = ref([])
const loading = ref(false)
const viewingAnalysis = ref(null)

async function loadProducts() {
  try {
    const { data } = await api.get('/products')
    products.value = data
  } catch (err) {
    console.error(err)
  }
}

async function loadAnalyses() {
  if (!productId.value) {
    analyses.value = []
    return
  }

  loading.value = true
  try {
    const params = analysisType.value ? { type: analysisType.value } : {}
    const { data } = await api.get(`/analyses/products/${productId.value}`, { params })
    analyses.value = data.analyses || []
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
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
  loadProducts()
})
</script>