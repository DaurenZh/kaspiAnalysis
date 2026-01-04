<template>
  <div class="container">
    <div class="tabs">
      <button 
        @click="activeTab = 'products'" 
        :class="['tab', { active: activeTab === 'products' }]"
      >
        Products
      </button>
      <button 
        @click="activeTab = 'analyses'" 
        :class="['tab', { active: activeTab === 'analyses' }]"
      >
        Analyses
      </button>
      <button 
        @click="activeTab = 'scheduled'" 
        :class="['tab', { active: activeTab === 'scheduled' }]"
      >
        Scheduled
      </button>
    </div>

    <ProductsTab v-if="activeTab === 'products'" />
    <AnalysesTab v-if="activeTab === 'analyses'" />
    <ScheduledTab v-if="activeTab === 'scheduled'" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ProductsTab from './tabs/ProductsTab.vue'
import AnalysesTab from './tabs/AnalysesTab.vue'
import ScheduledTab from './tabs/ScheduledTab.vue'

const activeTab = ref('products')
</script>

<style scoped>
.tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.tab {
  flex: 1;
  padding: 12px 20px;
  border: none;
  background: white;
  cursor: pointer;
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s;
}

.tab:hover {
  background: #f1f5f9;
}

.tab.active {
  background: #4f46e5;
  color: white;
}
</style>