const visionService = require('./visionService');
const textGenerationService = require('./textGenerationService');
const Product = require('../models/Product');
const Description = require('../models/Description');

/**
 * AI Service - Service tổng hợp xử lý AI
 * Kết hợp vision và text generation
 */
class AIService {
  /**
   * Xử lý toàn bộ quy trình: phân tích ảnh + sinh mô tả
   * @param {Object} params - Tham số đầu vào
   * @returns {Object} Kết quả hoàn chỉnh
   */
  async processProduct(params) {
    try {
      const {
        imagePath,
        productName,
        category,
        brand,
        price,
        attributes,
        trendKeywords,
        language = 'vi',
        saveToDb = true
      } = params;

      console.log('🚀 Starting AI product processing...');

      // Step 1: Phân tích hình ảnh
      console.log('Step 1/3: Analyzing image...');
      const imageAnalysis = await visionService.analyzeImage(imagePath, language);

      // Step 2: Merge attributes từ ảnh và input
      const mergedAttributes = this.mergeAttributes(attributes, imageAnalysis.attributes);

      // Step 3: Sinh mô tả sản phẩm
      console.log('Step 2/3: Generating description...');
      const description = await textGenerationService.generateDescription({
        productName,
        category: category || imageAnalysis.category,
        brand,
        price,
        attributes: mergedAttributes,
        imageAnalysis: imageAnalysis.rawDescription,
        trendKeywords,
        language
      });

      // Step 4: Lưu vào database (nếu cần)
      let savedProduct = null;
      let savedDescription = null;

      if (saveToDb) {
        console.log('Step 3/3: Saving to database...');
        const saveResult = await this.saveToDatabase({
          productName,
          category: category || imageAnalysis.category,
          brand,
          price,
          attributes: mergedAttributes,
          imagePath,
          imageAnalysis,
          description
        });

        savedProduct = saveResult.product;
        savedDescription = saveResult.description;
      }

      console.log('✅ AI processing completed successfully!');

      return {
        success: true,
        data: {
          imageAnalysis,
          description,
          mergedAttributes,
          product: savedProduct,
          descriptionRecord: savedDescription
        }
      };

    } catch (error) {
      console.error('❌ Error in AI processing:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Chỉ phân tích ảnh
   */
  async analyzeImageOnly(imagePath, language = 'vi') {
    try {
      const result = await visionService.analyzeImage(imagePath, language);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Chỉ sinh mô tả (không cần ảnh)
   */
  async generateDescriptionOnly(productData) {
    try {
      const result = await textGenerationService.generateDescription(productData);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Merge attributes từ nhiều nguồn
   */
  mergeAttributes(manualAttributes = {}, aiAttributes = {}) {
    const merged = { ...manualAttributes };

    // Merge colors
    if (aiAttributes.colors && aiAttributes.colors.length > 0) {
      merged.color = merged.color || [];
      if (!Array.isArray(merged.color)) {
        merged.color = [merged.color];
      }
      // Add AI detected colors if not already present
      aiAttributes.colors.forEach(color => {
        if (!merged.color.includes(color)) {
          merged.color.push(color);
        }
      });
    }

    // Merge materials
    if (aiAttributes.materials && aiAttributes.materials.length > 0 && !merged.material) {
      merged.material = aiAttributes.materials[0];
    }

    // Merge styles
    if (aiAttributes.styles && aiAttributes.styles.length > 0 && !merged.style) {
      merged.style = aiAttributes.styles.join(', ');
    }

    // Merge patterns
    if (aiAttributes.patterns && aiAttributes.patterns.length > 0 && !merged.pattern) {
      merged.pattern = aiAttributes.patterns[0];
    }

    return merged;
  }

  /**
   * Lưu kết quả vào database
   */
  async saveToDatabase(data) {
    try {
      // Tạo Product record
      const product = new Product({
        name: data.productName,
        category: data.category,
        brand: data.brand,
        price: data.price,
        attributes: data.attributes,
        images: [{
          url: data.imagePath,
          filename: data.imagePath.split('/').pop(),
          isPrimary: true
        }],
        aiAnalysis: {
          visionResult: data.imageAnalysis.rawDescription,
          detectedAttributes: data.imageAnalysis.attributes,
          confidence: data.imageAnalysis.confidence,
          analyzedAt: new Date()
        },
        status: 'active'
      });

      await product.save();

      // Tạo Description record
      const description = new Description({
        productId: product._id,
        title: data.description.title,
        shortDescription: data.description.shortDescription,
        fullDescription: data.description.fullDescription,
        seoKeywords: data.description.seoKeywords,
        suggestedCategory: data.description.suggestedCategory,
        generationParams: data.description.generationParams,
        quality: data.description.quality,
        status: 'generated'
      });

      await description.save();

      return {
        product,
        description
      };

    } catch (error) {
      console.error('Error saving to database:', error.message);
      throw error;
    }
  }

  /**
   * Regenerate mô tả cho sản phẩm đã có
   */
  async regenerateDescription(productId, options = {}) {
    try {
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      const description = await textGenerationService.generateDescription({
        productName: product.name,
        category: product.category,
        brand: product.brand,
        price: product.price,
        attributes: product.attributes,
        imageAnalysis: product.aiAnalysis?.visionResult,
        trendKeywords: options.trendKeywords || [],
        language: options.language || 'vi'
      });

      // Lưu description mới
      const newDescription = new Description({
        productId: product._id,
        ...description,
        status: 'generated'
      });

      await newDescription.save();

      return {
        success: true,
        data: newDescription
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Batch processing - xử lý nhiều sản phẩm
   */
  async batchProcess(products, options = {}) {
    const results = [];
    const { concurrency = 3 } = options;

    console.log(`🔄 Processing ${products.length} products with concurrency ${concurrency}...`);

    // Process in batches
    for (let i = 0; i < products.length; i += concurrency) {
      const batch = products.slice(i, i + concurrency);
      const batchResults = await Promise.allSettled(
        batch.map(product => this.processProduct(product))
      );

      results.push(...batchResults.map((result, index) => ({
        index: i + index,
        status: result.status,
        data: result.status === 'fulfilled' ? result.value : null,
        error: result.status === 'rejected' ? result.reason : null
      })));

      // Log progress
      console.log(`Progress: ${Math.min(i + concurrency, products.length)}/${products.length}`);

      // Delay between batches to avoid rate limiting
      if (i + concurrency < products.length) {
        await this.sleep(2000);
      }
    }

    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    console.log(`✅ Batch processing completed: ${successful} successful, ${failed} failed`);

    return {
      total: products.length,
      successful,
      failed,
      results
    };
  }

  /**
   * Get statistics
   */
  async getStatistics(startDate, endDate) {
    try {
      const stats = {
        totalProducts: await Product.countDocuments({
          createdAt: { $gte: startDate, $lte: endDate }
        }),
        totalDescriptions: await Description.countDocuments({
          createdAt: { $gte: startDate, $lte: endDate }
        }),
        averageQuality: await Description.aggregate([
          {
            $match: {
              createdAt: { $gte: startDate, $lte: endDate }
            }
          },
          {
            $group: {
              _id: null,
              avgScore: { $avg: '$quality.score' },
              avgReadability: { $avg: '$quality.readability' },
              avgSeoScore: { $avg: '$quality.seoScore' }
            }
          }
        ]),
        usageByPlatform: await Description.aggregate([
          {
            $match: {
              isUsed: true,
              usedAt: { $gte: startDate, $lte: endDate }
            }
          },
          {
            $group: {
              _id: '$platform',
              count: { $sum: 1 }
            }
          }
        ]),
        topCategories: await Product.aggregate([
          {
            $match: {
              createdAt: { $gte: startDate, $lte: endDate }
            }
          },
          {
            $group: {
              _id: '$category',
              count: { $sum: 1 }
            }
          },
          { $sort: { count: -1 } },
          { $limit: 10 }
        ])
      };

      return stats;

    } catch (error) {
      console.error('Error getting statistics:', error.message);
      throw error;
    }
  }

  /**
   * Helper: Sleep
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new AIService();