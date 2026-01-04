<template>
  <div>
    <AddProductForm @product-added="loadProducts" />
    <ProductsList :products="products" :loading="loading" @refresh="refreshProduct" @select="handleSelect" />
    <MerchantsView 
      v-if="selectedProduct" 
      :productId="selectedProduct"
      @close="selectedProduct = null"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import AddProductForm from '../product/AddProductForm.vue'
import ProductsList from '../product/ProductsList.vue'
import MerchantsView from '../merchant/MerchantsView.vue'

const api = axios.create({ baseURL: '/api', timeout: 60000 })

const products = ref([])
const loading = ref(false)
const selectedProduct = ref(null)

async function loadProducts() {
  loading.value = true
  try {
    const { data } = await api.get('/products')
    products.value = data
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function refreshProduct(productId) {
  try {
    await api.put(`/products/${productId}/refresh`)
    await loadProducts()
  } catch (err) {
    console.error(err)
  }
}

function handleSelect(productId) {
  selectedProduct.value = productId
}

onMounted(() => {
  loadProducts()
})
</script>