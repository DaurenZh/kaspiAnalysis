const express = require('express');
const router = express.Router();
const kaspiService = require('../services/kaspiService');
const aiService = require('../services/aiService');
const storageService = require('../services/storageService');

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Add new product to track
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - url
 *             properties:
 *               url:
 *                 type: string
 *                 example: "https://kaspi.kz/shop/p/generic-sf-400-102531445/"
 *     responses:
 *       200:
 *         description: Product successfully added
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 */
router.post('/', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const result = await kaspiService.updateProductData(url);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all tracked products
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: List of all tracked products
 *       500:
 *         description: Server error
 */
router.get('/', async (req, res) => {
  try {
    const products = await kaspiService.getAllProducts();
    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/products/{productId}/refresh:
 *   put:
 *     summary: Manually refresh product data from Kaspi with AI analysis
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         example: "102531445"
 *     responses:
 *       200:
 *         description: Product refreshed successfully
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
router.put('/:productId/refresh', async (req, res) => {
  try {
    const { productId } = req.params;
    
    const { Product } = require('../models');
    const product = await Product.findOne({ where: { productId } });
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const updateResult = await kaspiService.updateProductData(product.url);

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

    let aiAnalysis = null;
    let storageResult = null;

    try {
      console.log('Generating AI analysis for product update...');
      aiAnalysis = await aiService.analyzeScheduledUpdate(updateSummary);

      const fullAnalysis = {
        updateResult,
        updateSummary,
        aiAnalysis
      };

      storageResult = await storageService.saveAnalysis(
        fullAnalysis,
        'refresh-analysis',
        productId
      );

      console.log(`Refresh AI analysis saved: ${storageResult.filename}`);
    } catch (aiError) {
      console.error('Failed to generate AI analysis:', aiError.message);
    }

    return res.status(200).json({
      updateResult,
      aiAnalysis,
      storageResult,
      message: 'Product refreshed successfully' + (aiAnalysis ? ' with AI insights' : '')
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
