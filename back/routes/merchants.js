const express = require('express');
const router = express.Router();
const kaspiService = require('../services/kaspiService');

/**
 * @swagger
 * /api/merchants/{productId}/top10:
 *   get:
 *     summary: Get top 10 merchants by price
 *     tags: [Merchants]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         example: "102531445"
 *     responses:
 *       200:
 *         description: Top 10 merchants
 *       500:
 *         description: Server error
 */
router.get('/:productId/top10', async (req, res) => {
  try {
    const { productId } = req.params;
    const merchants = await kaspiService.getTop10Merchants(productId);
    return res.status(200).json(merchants);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/merchants/{productId}/all:
 *   get:
 *     summary: Get all merchants from Redis
 *     tags: [Merchants]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         example: "102531445"
 *     responses:
 *       200:
 *         description: All merchants
 *       500:
 *         description: Server error
 */
router.get('/:productId/all', async (req, res) => {
  try {
    const { productId } = req.params;
    const merchants = await kaspiService.getAllMerchants(productId);
    return res.status(200).json(merchants);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/merchants/{productId}/analyze:
 *   post:
 *     summary: Analyze your position among merchants
 *     tags: [Merchants]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         example: "102531445"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - price
 *             properties:
 *               price:
 *                 type: number
 *                 example: 15990
 *     responses:
 *       200:
 *         description: Position analysis
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 */
router.post('/:productId/analyze', async (req, res) => {
  try {
    const { productId } = req.params;
    const { price } = req.body;
    
    if (!price) {
      return res.status(400).json({ error: 'Price is required' });
    }

    const analysis = await kaspiService.analyzeMerchantPosition(productId, price);
    return res.status(200).json(analysis);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/merchants/{productId}/analyze/ai:
 *   post:
 *     summary: Get AI-enhanced analysis
 *     tags: [Merchants]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         example: "102531445"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - price
 *             properties:
 *               price:
 *                 type: number
 *                 example: 15990
 *     responses:
 *       200:
 *         description: AI-enhanced analysis
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 */
router.post('/:productId/analyze/ai', async (req, res) => {
  try {
    const { productId } = req.params;
    const { price } = req.body;
    
    if (!price) {
      return res.status(400).json({ error: 'Price is required' });
    }

    const analysis = await kaspiService.getAIAnalysis(productId, price);
    return res.status(200).json(analysis);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
