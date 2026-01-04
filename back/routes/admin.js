const express = require('express');
const router = express.Router();
const kaspiService = require('../services/kaspiService');
const aiService = require('../services/aiService');
const storageService = require('../services/storageService');

/**
 * @swagger
 * /api/admin/trigger-analysis:
 *   post:
 *     summary: Manually trigger scheduled analysis for all products
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Analysis triggered successfully
 *       500:
 *         description: Server error
 */
router.post('/trigger-analysis', async (req, res) => {
  try {
    console.log('Manually triggering scheduled analysis...');
    
    const { Product } = require('../models');
    const products = await Product.findAll();
    
    const updateResults = {
      timestamp: new Date().toISOString(),
      totalProducts: products.length,
      successCount: 0,
      failCount: 0,
      productChanges: []
    };

    for (const product of products) {
      try {
        console.log(`Processing product ${product.productId}...`);
        const result = await kaspiService.updateProductData(product.url);
        
        updateResults.successCount++;
        updateResults.productChanges.push({
          productId: product.productId,
          status: 'success',
          merchantCount: result.totalMerchants,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error(`Failed to update product ${product.productId}:`, error.message);
        updateResults.failCount++;
        updateResults.productChanges.push({
          productId: product.productId,
          status: 'failed',
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    let aiAnalysis = null;
    let storageResult = null;

    if (updateResults.successCount > 0) {
      try {
        console.log('Generating AI analysis for scheduled update...');
        aiAnalysis = await aiService.analyzeScheduledUpdate(updateResults);

        const fullAnalysis = {
          updateResults,
          aiAnalysis
        };

        storageResult = await storageService.saveAnalysis(
          fullAnalysis,
          'scheduled-analysis',
          'all-products'
        );

        console.log(`Scheduled update AI analysis saved: ${storageResult.filename}`);
      } catch (aiError) {
        console.error('Failed to generate AI analysis:', aiError.message);
      }
    }

    return res.status(200).json({
      message: 'Scheduled analysis completed',
      updateResults,
      aiAnalysis,
      storageResult
    });
  } catch (error) {
    console.error('Error triggering analysis:', error);
    return res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/admin/cron-info:
 *   get:
 *     summary: Get next scheduled analysis time
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Next run time
 *       500:
 *         description: Server error
 */
router.get('/cron-info', (req, res) => {
  try {
    const serverStartTime = global.serverStartTime || new Date();
    const now = new Date();
    
    const hoursSinceStart = (now - serverStartTime) / (1000 * 60 * 60);
    const periodsCompleted = Math.floor(hoursSinceStart / 24);
    
    const nextRun = new Date(serverStartTime.getTime() + (periodsCompleted + 1) * 24 * 60 * 60 * 1000);
    
    return res.status(200).json({
      nextRun: nextRun.toISOString(),
      serverStartTime: serverStartTime.toISOString()
    });
  } catch (error) {
    console.error('Error getting cron info:', error);
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
