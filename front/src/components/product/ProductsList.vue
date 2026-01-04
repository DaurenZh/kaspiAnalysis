<template>
  <div class="card">
    <h2>Products ({{ products.length }})</h2>
    <div v-if="loading" class="loading">Loading...</div>
    <div v-else-if="products.length === 0" class="loading">No products yet</div>
    <div v-else>
      <div v-for="product in products" :key="product.id" class="product-item">
        <div>
          <strong>{{ product.title || 'Untitled' }}</strong>
          <div class="product-meta">
            ID: {{ product.productId }} | 
            Updated: {{ formatDate(product.lastUpdated) }}
          </div>
        </div>
        <div class="product-actions">
          <button @click="$emit('select', product.productId)" class="btn btn-small btn-primary">
            View Merchants
          </button>
          <button @click="$emit('refresh', product.productId)" class="btn btn-small btn-secondary">
            Refresh
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  products: Array,
  loading: Boolean
})

defineEmits(['select', 'refresh'])

function formatDate(date) {
  return new Date(date).toLocaleString()
}
</script>

<style scoped>
.product-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8fafc;
  border-radius: 8px;
  margin: 10px 0;
}

.product-meta {
  font-size: 12px;
  color: #64748b;
  margin-top: 5px;
}

.product-actions {
  display: flex;
  gap: 8px;
}
</style>