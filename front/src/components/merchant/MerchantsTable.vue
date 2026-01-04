<template>
  <div v-if="loading" class="loading">Loading...</div>
  <table v-else-if="merchants.length > 0" class="merchants-table">
    <thead>
      <tr>
        <th>Rank</th>
        <th>Merchant</th>
        <th>Price</th>
        <th>Rating</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="m in merchants" :key="m.merchantId">
        <td><span class="rank">#{{ m.rank }}</span></td>
        <td>{{ m.merchantName }}</td>
        <td class="price">{{ formatPrice(m.price) }}</td>
        <td>{{ m.rating || 'N/A' }}</td>
      </tr>
    </tbody>
  </table>
</template>

<script setup>
defineProps({
  merchants: Array,
  loading: Boolean
})

function formatPrice(price) {
  return `${parseFloat(price).toLocaleString()} T`
}
</script>

<style scoped>
.merchants-table {
  width: 100%;
  border-collapse: collapse;
  margin: 15px 0;
}

.merchants-table th,
.merchants-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

.merchants-table th {
  background: #f8fafc;
  font-weight: 600;
}

.rank {
  background: #4f46e5;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.price {
  font-weight: 600;
  color: #059669;
}
</style>