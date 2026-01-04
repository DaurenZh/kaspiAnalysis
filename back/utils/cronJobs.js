const cron = require('node-cron');
const kaspiService = require('../services/kaspiService');
const aiService = require('../services/aiService');
const storageService = require('../services/storageService');
const { Product } = require('../models');

/**
 * Schedule automatic data refresh for all tracked products
 */
function startCronJobs() {
  const schedule = process.env.CRON_SCHEDULE || '0 0 * * *'; // Default: every 24 hours
  
  // Store last run time
  global.lastCronRun = null;

  cron.schedule(schedule, async () => {
    console.log('Running scheduled update for all products...');
    global.lastCronRun = new Date();
    
    const updateResults = {
      timestamp: new Date().toISOString(),
      totalProducts: 0,
      successCount: 0,
      failCount: 0,
      productChanges: []
    };

    try {
      const products = await Product.findAll();
      updateResults.totalProducts = products.length;
      
      for (const product of products) {
        try {
          console.log(`Updating product ${product.productId}...`);
          
          const result = await kaspiService.updateProductData(product.url);
          
          updateResults.successCount++;
          updateResults.productChanges.push({
            productId: product.productId,
            status: 'success',
            merchantCount: result.totalMerchants,
            timestamp: new Date().toISOString()
          });
          
          console.log(`Successfully updated product ${product.productId}`);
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
        
        // Wait 2 seconds between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      console.log('Scheduled update completed');
      
      // Generate AI analysis of the update
      if (updateResults.successCount > 0) {
        try {
          console.log('Generating AI analysis for scheduled update...');
          const aiAnalysis = await aiService.analyzeScheduledUpdate(updateResults);
          
          const fullAnalysis = {
            updateResults,
            aiAnalysis
          };
          
          // Save to MinIO
          const storageResult = await storageService.saveAnalysis(
            fullAnalysis,
            'scheduled-analysis',
            'all-products'
          );
          
          console.log(`Scheduled update AI analysis saved: ${storageResult.filename}`);
        } catch (aiError) {
          console.error('Failed to generate AI analysis:', aiError.message);
        }
      }
    } catch (error) {
      console.error('Error in scheduled update:', error);
    }
  });

  console.log(`Cron job scheduled: ${schedule}`);
  console.log(`Next run will be calculated from server start time`);
}

module.exports = { startCronJobs };
