const { parseKaspiProduct, extractProductId } = require('../kaspi-parser');
const { Product, Merchant } = require('../models');
const redisClient = require('../config/redis');
const storageService = require('./storageService');
const aiService = require('./aiService');
const { Op } = require('sequelize');

class KaspiService {
  /**
   * Fetch and store merchant data for a product
   */
  async updateProductData(url) {
    try {
      console.log(`Updating data for: ${url}`);
      
      const merchants = await parseKaspiProduct(url);
      
      if (!merchants || merchants.length === 0) {
        throw new Error('No merchants found');
      }

      const productId = extractProductId(url);
      
      if (!productId) {
        throw new Error('Could not extract product ID');
      }

      // Create or update product
      const [product] = await Product.findOrCreate({
        where: { productId },
        defaults: {
          url,
          title: merchants[0].product,
          lastUpdated: new Date()
        }
      });

      await product.update({ lastUpdated: new Date() });

      // Delete old merchant data from PostgreSQL
      await Merchant.destroy({
        where: { productId: product.id }
      });

      // Prepare all merchant data with ranks
      const allMerchantData = merchants.map((m, index) => ({
        productId: product.id,
        merchantId: m.merchantId,
        merchantName: m.merchantName,
        price: m.price,
        priceWithBonus: m.priceWithBonus,
        rating: m.rating,
        reviewsCount: m.reviewsCount,
        purchaseCount: m.purchaseCount,
        rank: index + 1
      }));

      // Store only TOP 10 in PostgreSQL
      const top10MerchantData = allMerchantData.slice(0, 10);
      await Merchant.bulkCreate(top10MerchantData);

      // Cache ALL merchants in Redis
      await redisClient.setEx(
        `product:${productId}:merchants`,
        86400, // 24 hours
        JSON.stringify(allMerchantData)
      );

      console.log(`Stored ${top10MerchantData.length} merchants in PostgreSQL`);
      console.log(`Cached ${allMerchantData.length} merchants in Redis`);
      
      return {
        productId: product.productId,
        totalMerchants: allMerchantData.length,
        storedInPostgres: top10MerchantData.length,
        cachedInRedis: allMerchantData.length,
        updated: true
      };
    } catch (error) {
      console.error('Error updating product data:', error);
      throw error;
    }
  }

  /**
   * Get top 10 merchants from PostgreSQL
   */
  async getTop10Merchants(productId) {
    try {
      const product = await Product.findOne({
        where: { productId }
      });

      if (!product) {
        throw new Error('Product not found');
      }

      const merchants = await Merchant.findAll({
        where: { productId: product.id },
        order: [['rank', 'ASC']],
        limit: 10
      });

      return merchants;
    } catch (error) {
      console.error('Error getting top 10 merchants:', error);
      throw error;
    }
  }

  /**
   * Get all merchants (from Redis first, fallback to DB)
   */
  async getAllMerchants(productId) {
    try {
      // Try Redis first
      const cached = await redisClient.get(`product:${productId}:merchants`);
      
      if (cached) {
        console.log('Returning cached data from Redis');
        return JSON.parse(cached);
      }

      // Fallback to database
      const product = await Product.findOne({
        where: { productId }
      });

      if (!product) {
        throw new Error('Product not found');
      }

      const merchants = await Merchant.findAll({
        where: { productId: product.id },
        order: [['rank', 'ASC']]
      });

      // Cache for next time
      await redisClient.setEx(
        `product:${productId}:merchants`,
        86400,
        JSON.stringify(merchants)
      );

      return merchants;
    } catch (error) {
      console.error('Error getting all merchants:', error);
      throw error;
    }
  }

  /**
   * Analyze merchant position based on price
   */
  async analyzeMerchantPosition(productId, price) {
    try {
      const allMerchants = await this.getAllMerchants(productId);
      
      if (!allMerchants || allMerchants.length === 0) {
        throw new Error('No merchants found for this product');
      }

      const priceNum = parseFloat(price);
      
      // Find position
      let position = 1;
      let cheaperCount = 0;
      let samePrice = [];
      let expensiveCount = 0;

      for (const merchant of allMerchants) {
        const merchantPrice = parseFloat(merchant.price);
        
        if (merchantPrice < priceNum) {
          cheaperCount++;
        } else if (merchantPrice === priceNum) {
          samePrice.push(merchant.merchantName);
        } else {
          expensiveCount++;
        }
      }

      position = cheaperCount + 1;

      const lowestPrice = Math.min(...allMerchants.map(m => parseFloat(m.price)));
      const highestPrice = Math.max(...allMerchants.map(m => parseFloat(m.price)));
      const averagePrice = allMerchants.reduce((sum, m) => sum + parseFloat(m.price), 0) / allMerchants.length;

      const priceDiffFromLowest = priceNum - lowestPrice;
      const percentageAboveLowest = ((priceDiffFromLowest / lowestPrice) * 100).toFixed(2);

      const basicAnalysis = {
        productId,
        yourPrice: priceNum,
        position: position,
        totalMerchants: allMerchants.length,
        analysis: {
          cheaperMerchants: cheaperCount,
          samePriceMerchants: samePrice.length,
          expensiveMerchants: expensiveCount,
          merchantsWithSamePrice: samePrice
        },
        priceComparison: {
          lowestPrice: lowestPrice,
          highestPrice: highestPrice,
          averagePrice: parseFloat(averagePrice.toFixed(2)),
          differenceFromLowest: parseFloat(priceDiffFromLowest.toFixed(2)),
          percentageAboveLowest: parseFloat(percentageAboveLowest)
        },
        recommendation: this.generateRecommendation(position, allMerchants.length, percentageAboveLowest),
        timestamp: new Date().toISOString()
      };

      // Save to MinIO
      const storageResult = await storageService.saveAnalysis(
        basicAnalysis,
        'merchant-analysis',
        productId
      );

      console.log(`Analysis saved to MinIO: ${storageResult.filename}`);

      return {
        ...basicAnalysis,
        storage: storageResult
      };
    } catch (error) {
      console.error('Error analyzing merchant position:', error);
      throw error;
    }
  }

  /**
   * Get AI-enhanced analysis
   */
  async getAIAnalysis(productId, price) {
    try {
      // First get basic analysis
      const basicAnalysis = await this.analyzeMerchantPosition(productId, price);
      
      // Get AI insights
      const aiAnalysis = await aiService.analyzeMerchantPosition(basicAnalysis);
      
      const enhancedAnalysis = {
        ...basicAnalysis,
        aiInsights: aiAnalysis
      };

      // Save AI analysis to MinIO
      const storageResult = await storageService.saveAnalysis(
        enhancedAnalysis,
        'ai-analysis',
        productId
      );

      console.log(`AI Analysis saved to MinIO: ${storageResult.filename}`);

      return {
        ...enhancedAnalysis,
        aiStorage: storageResult
      };
    } catch (error) {
      console.error('Error getting AI analysis:', error);
      throw error;
    }
  }

  /**
   * Generate recommendation based on position
   */
  generateRecommendation(position, total, percentageAbove) {
    if (position === 1) {
      return 'Excellent! You have the lowest price.';
    } else if (position <= 3) {
      return 'Very competitive! You are in the top 3.';
    } else if (position <= 10) {
      return 'Good position in top 10, but consider lowering price to increase competitiveness.';
    } else if (percentageAbove <= 5) {
      return 'Your price is close to the market leader. Small reduction could improve ranking significantly.';
    } else if (percentageAbove <= 10) {
      return 'Consider reducing price by 5-10% to become more competitive.';
    } else {
      return 'Your price is significantly higher than competitors. Major price adjustment recommended.';
    }
  }

  /**
   * Get all tracked products
   */
  async getAllProducts() {
    try {
      return await Product.findAll({
        order: [['lastUpdated', 'DESC']]
      });
    } catch (error) {
      console.error('Error getting all products:', error);
      throw error;
    }
  }
}

module.exports = new KaspiService();
