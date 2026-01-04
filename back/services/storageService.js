const { minioClient, BUCKET_NAME } = require('../config/minio');
const { v4: uuidv4 } = require('uuid');
const stream = require('stream');

class StorageService {
  /**
   * Save analysis as JSON file to MinIO
   */
  async saveAnalysis(data, type, productId) {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `${type}/${productId}/${timestamp}_${uuidv4()}.json`;
      
      const jsonString = JSON.stringify(data, null, 2);
      const buffer = Buffer.from(jsonString);
      const bufferStream = new stream.PassThrough();
      bufferStream.end(buffer);

      await minioClient.putObject(
        BUCKET_NAME,
        filename,
        bufferStream,
        buffer.length,
        {
          'Content-Type': 'application/json',
          'x-amz-meta-product-id': productId,
          'x-amz-meta-analysis-type': type,
          'x-amz-meta-timestamp': timestamp
        }
      );

      console.log(`Saved ${type} analysis to MinIO: ${filename}`);
      
      return {
        filename,
        bucket: BUCKET_NAME,
        size: buffer.length,
        url: await this.getFileUrl(filename)
      };
    } catch (error) {
      console.error('Error saving to MinIO:', error);
      throw error;
    }
  }

  /**
   * Get analysis file from MinIO
   */
  async getAnalysis(filename) {
    try {
      // Check if the filename includes a path, if not, prepend the default path
      if (!filename.includes('/')) {
        filename = `scheduled-analysis/${filename}`;
      }
      
      const dataStream = await minioClient.getObject(BUCKET_NAME, filename);
      
      return new Promise((resolve, reject) => {
        const chunks = [];
        dataStream.on('data', (chunk) => chunks.push(chunk));
        dataStream.on('end', () => {
          const jsonString = Buffer.concat(chunks).toString('utf-8');
          resolve(JSON.parse(jsonString));
        });
        dataStream.on('error', reject);
      });
    } catch (error) {
      console.error('Error retrieving from MinIO:', error);
      throw error;
    }
  }

  /**
   * List all analyses for a product
   */
  async listProductAnalyses(productId, type = null) {
    try {
      let prefix;
      
      if (type) {
        // Special handling for scheduled-analysis - stored under 'all-products'
        if (type === 'scheduled-analysis') {
          prefix = `${type}/all-products/`;
        } else {
          // For other types, search in specific product folder
          prefix = `${type}/${productId}/`;
        }
      } else {
        // If no type, search all type folders for this product
        const types = ['merchant-analysis', 'ai-analysis', 'refresh-analysis'];
        const allObjects = [];
        
        // Search product-specific analyses
        for (const analysisType of types) {
          const typePrefix = `${analysisType}/${productId}/`;
          const stream = minioClient.listObjects(BUCKET_NAME, typePrefix, true);
          
          await new Promise((resolve, reject) => {
            stream.on('data', (obj) => allObjects.push(obj));
            stream.on('end', resolve);
            stream.on('error', reject);
          });
        }
        
        // Also include all scheduled analyses (applies to all products)
        const scheduledPrefix = 'scheduled-analysis/all-products/';
        const scheduledStream = minioClient.listObjects(BUCKET_NAME, scheduledPrefix, true);
        
        await new Promise((resolve, reject) => {
          scheduledStream.on('data', (obj) => allObjects.push(obj));
          scheduledStream.on('end', resolve);
          scheduledStream.on('error', reject);
        });
        
        return allObjects;
      }
      
      const objectsList = [];
      const stream = minioClient.listObjects(BUCKET_NAME, prefix, true);
      
      return new Promise((resolve, reject) => {
        stream.on('data', (obj) => objectsList.push(obj));
        stream.on('end', () => resolve(objectsList));
        stream.on('error', reject);
      });
    } catch (error) {
      console.error('Error listing analyses:', error);
      throw error;
    }
  }

  /**
   * Get presigned URL for file access
   */
  async getFileUrl(filename) {
    try {
      return await minioClient.presignedGetObject(
        BUCKET_NAME,
        filename
      );
    } catch (error) {
      console.error('Error generating URL:', error);
      throw error;
    }
  }

  /**
   * Delete analysis file
   */
  async deleteAnalysis(filename) {
    try {
      await minioClient.removeObject(BUCKET_NAME, filename);
      console.log(`Deleted analysis: ${filename}`);
      return true;
    } catch (error) {
      console.error('Error deleting from MinIO:', error);
      throw error;
    }
  }
}

module.exports = new StorageService();
