<template>
  <div v-if="loading" class="loading">Loading...</div>
  <div v-else-if="analyses.length === 0" class="loading">No analyses found</div>
  <div v-else class="analyses-list">
    <div v-for="analysis in analyses" :key="analysis.name" class="analysis-item">
      <div>
        <strong>{{ getFileName(analysis.name) }}</strong>
        <div class="analysis-meta">
          {{ formatSize(analysis.size) }} | {{ formatDate(analysis.lastModified) }}
        </div>
      </div>
      <div class="analysis-actions">
        <button @click="$emit('view', analysis.name)" class="btn btn-small btn-primary">
          View
        </button>
        <button @click="$emit('download', analysis.name)" class="btn btn-small btn-secondary">
          Download
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  analyses: Array,
  loading: Boolean
})

defineEmits(['view', 'download'])

function getFileName(path) {
  return path.split('/').pop()
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function formatDate(date) {
  return new Date(date).toLocaleString()
}
</script>

<style scoped>
.analyses-list {
  margin-top: 15px;
}

.analysis-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8fafc;
  border-radius: 8px;
  margin: 10px 0;
}

.analysis-meta {
  font-size: 12px;
  color: #64748b;
  margin-top: 5px;
}

.analysis-actions {
  display: flex;
  gap: 8px;
}
</style>