<template>
  <div class="filters">
    <select :value="productId" @change="$emit('update:productId', $event.target.value)" class="input">
      <option value="">Select product...</option>
      <option v-for="p in products" :key="p.id" :value="p.productId">
        {{ p.title || p.productId }}
      </option>
    </select>
    <select :value="type" @change="$emit('update:type', $event.target.value)" class="input">
      <option value="">All Types</option>
      <option value="merchant-analysis">Merchant Analysis</option>
      <option value="ai-analysis">AI Analysis</option>
      <option value="refresh-analysis">Refresh Analysis</option>
    </select>
  </div>
</template>

<script setup>
defineProps({
  products: Array,
  productId: String,
  type: String
})

defineEmits(['update:productId', 'update:type', 'filter'])
</script>

<style scoped>
.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.filters select {
  flex: 1;
}
</style>