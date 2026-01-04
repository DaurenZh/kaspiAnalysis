<template>
  <div class="card">
    <div class="card-header">
      <h2>Merchants for {{ productId }}</h2>
      <button @click="$emit('close')" class="btn btn-small">Close</button>
    </div>
    
    <div class="merchants-actions">
      <button @click="loadTop10" class="btn btn-secondary">Top 10</button>
      <button @click="loadAll" class="btn btn-secondary">All</button>
    </div>

    <MerchantsTable :merchants="merchants" :loading="loading" />
    <PriceAnalysis :productId="productId" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import MerchantsTable from './MerchantsTable.vue'
import PriceAnalysis from './PriceAnalysis.vue'

const props = defineProps({
  productId: String
})

defineEmits(['close'])

const api = axios.create({ baseURL: '/api', timeout: 60000 })
const merchants = ref([])
const loading = ref(false)

async function loadTop10() {
  loading.value = true
  try {
    const { data } = await api.get(`/merchants/${props.productId}/top10`)
    merchants.value = data
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function loadAll() {
  loading.value = true
  try {
    const { data } = await api.get(`/merchants/${props.productId}/all`)
    merchants.value = data
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadTop10()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.merchants-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}
</style>