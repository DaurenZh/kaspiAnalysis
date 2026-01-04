const express = require('express');
const router = express.Router();
const storageService = require('../services/storageService');

/**
 * @swagger
 * /api/analyses/products/{productId}:
 *   get:
 *     summary: List all analyses for a product
 *     tags: [Analyses]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         example: "102531445"
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [merchant-analysis, ai-analysis, scheduled-analysis, refresh-analysis]
 *     responses:
 *       200:
 *         description: List of analyses
 *       500:
 *         description: Server error
 */
router.get('/products/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { type } = req.query;
    
    console.log(`Fetching analyses for product: ${productId}, type: ${type || 'all'}`);
    
    const analyses = await storageService.listProductAnalyses(productId, type);
    
    console.log(`Found ${analyses.length} analyses`);
    
    return res.status(200).json({
      productId,
      type: type || 'all',
      count: analyses.length,
      analyses: analyses.map(a => ({
        name: a.name,
        size: a.size,
        lastModified: a.lastModified,
        etag: a.etag
      }))
    });
  } catch (error) {
    console.error('Error listing analyses:', error);
    return res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/analyses/scheduled:
 *   get:
 *     summary: Get all scheduled analyses
 *     tags: [Analyses]
 *     responses:
 *       200:
 *         description: List of scheduled analyses
 *       500:
 *         description: Server error
 */
router.get('/scheduled', async (req, res) => {
  try {
    console.log('Fetching all scheduled analyses...');
    
    const analyses = await storageService.listProductAnalyses('all-products', 'scheduled-analysis');
    
    console.log(`Found ${analyses.length} scheduled analyses`);
    
    return res.status(200).json({
      type: 'scheduled-analysis',
      count: analyses.length,
      analyses: analyses.map(a => ({
        name: a.name,
        size: a.size,
        lastModified: a.lastModified,
        etag: a.etag
      }))
    });
  } catch (error) {
    console.error('Error listing scheduled analyses:', error);
    return res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/analyses/view/{filename}:
 *   get:
 *     summary: View analysis file as JSON
 *     tags: [Analyses]
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: Full path to file
 *     responses:
 *       200:
 *         description: Analysis data
 *       404:
 *         description: File not found
 *       500:
 *         description: Server error
 */
router.get('/view/:filename(*)', async (req, res) => {
  try {
    const filename = req.params.filename;
    console.log(`Fetching analysis file: ${filename}`);
    
    const analysis = await storageService.getAnalysis(filename);
    return res.status(200).json(analysis);
  } catch (error) {
    console.error('Error retrieving analysis:', error);
    if (error.code === 'NoSuchKey') {
      return res.status(404).json({ error: 'Analysis file not found' });
    }
    return res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/analyses/download/{filename}:
 *   get:
 *     summary: Download analysis file
 *     tags: [Analyses]
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File download
 *       404:
 *         description: File not found
 *       500:
 *         description: Server error
 */
router.get('/download/:filename(*)', async (req, res) => {
  try {
    const filename = req.params.filename;
    console.log(`Downloading analysis file: ${filename}`);
    
    const url = await storageService.getFileUrl(filename, 3600);
    return res.redirect(url);
  } catch (error) {
    console.error('Error downloading analysis:', error);
    if (error.code === 'NoSuchKey') {
      return res.status(404).json({ error: 'Analysis file not found' });
    }
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
