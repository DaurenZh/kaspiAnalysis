<template>
  <div class="analysis-result">
    <h4>Results</h4>
    <div class="result-grid">
      <div class="result-item">
        <div class="label">Your Position</div>
        <div class="value">#{{ result.position }} / {{ result.totalMerchants }}</div>
      </div>
      <div class="result-item">
        <div class="label">Lowest Price</div>
        <div class="value">{{ formatPrice(result.priceComparison.lowestPrice) }}</div>
      </div>
      <div class="result-item">
        <div class="label">Your Difference</div>
        <div class="value">+{{ result.priceComparison.percentageAboveLowest }}%</div>
      </div>
    </div>
    <div class="recommendation">
      <strong>Recommendation:</strong> {{ result.recommendation }}
    </div>
    
    <div v-if="result.aiInsights" class="ai-insights">
      <h4>AI Insights</h4>
      <div class="insight-box">
        <strong>Position:</strong> {{ result.aiInsights.analysis.competitivePosition }}
      </div>
      <div v-if="result.aiInsights.analysis.priceOptimization" class="insight-box">
        <strong>Suggested Price:</strong> {{ formatPrice(result.aiInsights.analysis.priceOptimization.suggestedPrice) }}
        <br>
        <strong>Expected Position:</strong> #{{ result.aiInsights.analysis.priceOptimization.expectedPosition }}
        <br>
        {{ result.aiInsights.analysis.priceOptimization.reasoning }}
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  result: Object
})

function formatPrice(price) {
  return `${parseFloat(price).toLocaleString()} T`
}
</script>

<style scoped>
.analysis-result {
  margin-top: 20px;
  padding: 20px;
  background: #f8fafc;
  border-radius: 8px;
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  margin: 15px 0;
}

.result-item {
  text-align: center;
  padding: 15px;
  background: white;
  border-radius: 6px;
}

.result-item .label {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 5px;
}

.result-item .value {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

.recommendation {
  background: #eff6ff;
  padding: 15px;
  border-radius: 6px;
  border-left: 4px solid #3b82f6;
  margin-top: 15px;
}

.ai-insights {
  margin-top: 20px;
}

.insight-box {
  background: #f3e8ff;
  padding: 15px;
  border-radius: 6px;
  margin: 10px 0;
}
</style>