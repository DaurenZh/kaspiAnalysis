const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class AIService {
  /**
   * Analyze merchant position with AI
   */
  async analyzeMerchantPosition(analysisData) {
    try {
      const prompt = this.buildAnalysisPrompt(analysisData);
      
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a pricing strategy expert for e-commerce. Analyze merchant positions and provide actionable insights in JSON format.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7
      });

      const aiAnalysis = JSON.parse(completion.choices[0].message.content);
      
      return {
        timestamp: new Date().toISOString(),
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        tokensUsed: completion.usage.total_tokens,
        analysis: aiAnalysis
      };
    } catch (error) {
      console.error('AI Analysis Error:', error);
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  /**
   * Build prompt for AI analysis
   */
  buildAnalysisPrompt(data) {
    return `
Analyze this merchant pricing data and provide strategic recommendations:

Product: ${data.productId || 'Unknown'}
Your Price: ${data.yourPrice}
Your Position: ${data.position} out of ${data.totalMerchants}

Market Analysis:
- Cheapest Price: ${data.priceComparison?.lowestPrice}
- Most Expensive: ${data.priceComparison?.highestPrice}
- Average Price: ${data.priceComparison?.averagePrice}
- Your difference from lowest: ${data.priceComparison?.differenceFromLowest} (${data.priceComparison?.percentageAboveLowest}%)

Competition:
- ${data.analysis?.cheaperMerchants} merchants are cheaper
- ${data.analysis?.samePriceMerchants} merchants have the same price
- ${data.analysis?.expensiveMerchants} merchants are more expensive

Provide analysis in this JSON format:
{
  "competitivePosition": "string describing market position",
  "pricingStrategy": "aggressive|competitive|premium",
  "recommendations": [
    {
      "action": "string",
      "impact": "high|medium|low",
      "description": "string"
    }
  ],
  "priceOptimization": {
    "suggestedPrice": number,
    "expectedPosition": number,
    "reasoning": "string"
  },
  "marketInsights": {
    "priceDistribution": "string",
    "competitionLevel": "high|medium|low",
    "marketTrend": "string"
  },
  "riskAssessment": {
    "level": "high|medium|low",
    "factors": ["string"]
  }
}
`;
  }

  /**
   * Analyze scheduled update results
   */
  async analyzeScheduledUpdate(updateResults) {
    try {
      const prompt = this.buildScheduledUpdatePrompt(updateResults);
      
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a market analysis expert. Analyze product price changes and market trends.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7
      });

      const aiAnalysis = JSON.parse(completion.choices[0].message.content);
      
      return {
        timestamp: new Date().toISOString(),
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        tokensUsed: completion.usage.total_tokens,
        analysis: aiAnalysis
      };
    } catch (error) {
      console.error('AI Scheduled Update Analysis Error:', error);
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  /**
   * Build prompt for scheduled update analysis
   */
  buildScheduledUpdatePrompt(data) {
    return `
Analyze this scheduled market update for products:

Update Summary:
- Total Products Tracked: ${data.totalProducts}
- Successfully Updated: ${data.successCount}
- Failed Updates: ${data.failCount}
- Timestamp: ${data.timestamp}

Product Changes:
${JSON.stringify(data.productChanges, null, 2)}

Provide analysis in this JSON format:
{
  "marketOverview": {
    "status": "stable|volatile|trending",
    "description": "string"
  },
  "priceMovements": [
    {
      "productId": "string",
      "trend": "increasing|decreasing|stable",
      "significance": "high|medium|low",
      "analysis": "string"
    }
  ],
  "alerts": [
    {
      "severity": "high|medium|low",
      "type": "price_drop|price_spike|new_competitor|other",
      "message": "string",
      "affectedProducts": ["string"]
    }
  ],
  "recommendations": [
    {
      "action": "string",
      "priority": "high|medium|low",
      "reasoning": "string"
    }
  ],
  "competitiveIntelligence": {
    "newMerchants": number,
    "exitedMerchants": number,
    "marketConcentration": "string"
  }
}
`;
  }

  /**
   * Analyze product refresh (single product update)
   */
  async analyzeProductRefresh(productId, updateResult) {
    const updateSummary = {
      timestamp: new Date().toISOString(),
      totalProducts: 1,
      successCount: 1,
      failCount: 0,
      productChanges: [{
        productId: productId,
        status: 'success',
        merchantCount: updateResult.totalMerchants,
        storedInPostgres: updateResult.storedInPostgres,
        cachedInRedis: updateResult.cachedInRedis,
        timestamp: new Date().toISOString()
      }]
    };

    return await this.analyzeScheduledUpdate(updateSummary);
  }
}

module.exports = new AIService();
