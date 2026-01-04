<template>
  <div class="card">
    <h2>Add Product</h2>
    <div class="add-form">
      <input
        v-model="productUrl"
        type="text"
        class="input"
        placeholder="Enter Kaspi product URL"
        @keyup.enter="addProduct"
      />
      <button @click="addProduct" class="btn btn-primary" :disabled="loading">
        {{ loading ? 'Adding...' : 'Add' }}
      </button>
    </div>
    <div v-if="error" class="error">{{ error }}</div>
    <div v-if="success" class="success">{{ success }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const emit = defineEmits(['product-added'])
const api = axios.create({ baseURL: '/api', timeout: 60000 })

const productUrl = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')

async function addProduct() {
  if (!productUrl.value) return
  
  loading.value = true
  error.value = ''
  success.value = ''
  
  try {
    const { data } = await api.post('/products', { url: productUrl.value })
    success.value = `Added! Found ${data.totalMerchants} merchants`
    productUrl.value = ''
    emit('product-added')
    setTimeout(() => success.value = '', 3000)
  } catch (err) {
    error.value = err.response?.data?.error || 'Failed'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.add-form {
  display: flex;
  gap: 10px;
  margin-top: 15px;
}

.add-form .input {
  flex: 1;
}
</style>