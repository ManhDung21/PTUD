/**
 * Quality Analyzer Service
 * Service chính để phân tích và đánh giá chất lượng sản phẩm toàn diện
 */

const gptVisionService = require('./gptVisionService');
const claudeVisionService = require('./claudeVisionService');
const sentimentService = require('./sentimentService');
const Product = require('../models/Product');
const logger = require('../utils/logger');

class QualityAnalyzerService {
  constructor() {
    this.visionProvider = process.env.VISION_PROVIDER || 'gpt'; // gpt, claude
  }

  /**
   * Phân tích toàn diện chất lượng sản phẩm
   */
  async analyzeProduct(productId, options = {}) {
    try {
      // Lấy thông tin sản phẩm
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      const {
        includeImageAnalysis = true,
        includeDescriptionComparison = true,
        includeReviewAnalysis = true,
        includeMultiImageAnalysis = false
      } = options;

      const results = {
        productId: product._id,
        productName: product.name,
        analyzedAt: new Date(),
        analyses: {}
      };

      // 1. Phân tích chất lượng từ ảnh
      if (includeImageAnalysis && product.images && product.images.length > 0) {
        logger.info('Analyzing product quality from image...');
        results.analyses.imageQuality = await this._analyzeImageQuality(
          product.images[0],
          product
        );
      }

      // 2. So sánh ảnh với mô tả
      if (includeDescriptionComparison && product.images && product.images.length > 0) {
        logger.info('Comparing image with description...');
        results.analyses.descriptionMatch = await this._compareWithDescription(
          product.images[0],
          product.description || product.aiAnalysis?.description,
          product
        );
      }

      // 3. Phân tích reviews
      if (includeReviewAnalysis && product.reviews && product.reviews.length > 0) {
        logger.info('Analyzing customer reviews...');
        results.analyses.reviewSentiment = await this._analyzeReviews(
          product.reviews,
          product
        );
      }

      // 4. Phân tích nhiều ảnh
      if (includeMultiImageAnalysis && product.images && product.images.length > 1) {
        logger.info('Analyzing multiple images...');
        results.analyses.multiImageAnalysis = await this._analyzeMultipleImages(
          product.images,
          product
        );
      }

      // 5. Tổng hợp đánh giá cuối cùng
      results.finalAssessment = this._generateFinalAssessment(results.analyses, product);

      // 6. Lưu kết quả vào database
      await this._saveAnalysisResults(product, results);

      return {
        success: true,
        data: results
      };

    } catch (error) {
      logger.error('Quality analysis error:', error.message);
      throw error;
    }
  }

  /**
   * Phân tích chất lượng từ ảnh
   */
  async _analyzeImageQuality(imageUrl, product) {
    try {
      const visionService = this._getVisionService();
      
      const productInfo = {
        name: product.name,
        category: product.category,
        price: product.price,
        description: product.description
      };

      const result = await visionService.analyzeProductQuality(imageUrl, productInfo);
      
      return {
        provider: this.visionProvider,
        timestamp: new Date(),
        ...result
      };

    } catch (error) {
      logger.error('Image quality analysis error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * So sánh ảnh với mô tả
   */
  async _compareWithDescription(imageUrl, description, product) {
    try {
      if (!description) {
        return {
          success: false,
          error: 'No description available for comparison'
        };
      }

      const visionService = this._getVisionService();
      
      const productInfo = {
        name: product.name,
        category: product.category
      };

      const result = await visionService.compareImageWithDescription(
        imageUrl,
        description,
        productInfo
      );
      
      return {
        provider: this.visionProvider,
        timestamp: new Date(),
        ...result
      };

    } catch (error) {
      logger.error('Description comparison error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Phân tích reviews
   */
  async _analyzeReviews(reviews, product) {
    try {
      const productInfo = {
        name: product.name,
        category: product.category,
        price: product.price
      };

      const result = await sentimentService.analyzeReviews(reviews, productInfo);
      
      return {
        timestamp: new Date(),
        ...result
      };

    } catch (error) {
      logger.error('Review analysis error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Phân tích nhiều ảnh
   */
  async _analyzeMultipleImages(imageUrls, product) {
    try {
      const visionService = this._getVisionService();
      
      const productInfo = {
        name: product.name,
        category: product.category
      };

      const result = await visionService.analyzeMultipleImages(imageUrls, productInfo);
      
      return {
        provider: this.visionProvider,
        timestamp: new Date(),
        ...result
      };

    } catch (error) {
      logger.error('Multi-image analysis error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Tổng hợp đánh giá cuối cùng
   */
  _generateFinalAssessment(analyses, product) {
    const assessment = {
      overallScore: 0,
      qualityGrade: 'N/A',
      trustScore: 0,
      strengths: [],
      weaknesses: [],
      risks: [],
      recommendations: [],
      summary: ''
    };

    let scoreCount = 0;
    let totalScore = 0;

    // Tổng hợp từ image quality
    if (analyses.imageQuality?.success && analyses.imageQuality.data) {
      const imgData = analyses.imageQuality.data;
      totalScore += imgData.overallScore || 0;
      scoreCount++;

      if (imgData.overallScore >= 80) {
        assessment.strengths.push('Chất lượng sản phẩm xuất sắc từ ảnh');
      } else if (imgData.overallScore < 50) {
        assessment.weaknesses.push('Chất lượng sản phẩm cần cải thiện');
      }

      if (imgData.overallCondition?.issues?.length > 0) {
        assessment.weaknesses.push(...imgData.overallCondition.issues);
      }

      if (imgData.overallCondition?.strengths?.length > 0) {
        assessment.strengths.push(...imgData.overallCondition.strengths);
      }

      if (imgData.recommendations?.length > 0) {
        assessment.recommendations.push(...imgData.recommendations);
      }
    }

    // Tổng hợp từ description match
    if (analyses.descriptionMatch?.success && analyses.descriptionMatch.data) {
      const matchData = analyses.descriptionMatch.data;
      totalScore += matchData.matchScore || 0;
      scoreCount++;

      assessment.trustScore = matchData.trustScore || matchData.matchScore || 0;

      if (matchData.misleadingRisk?.level === 'high' || matchData.misleadingRisk?.level === 'medium') {
        assessment.risks.push({
          type: 'misleading_description',
          level: matchData.misleadingRisk.level,
          details: matchData.misleadingRisk.reasons
        });
      }

      if (matchData.discrepancies?.length > 0) {
        matchData.discrepancies.forEach(disc => {
          if (disc.severity === 'high') {
            assessment.weaknesses.push(`Không khớp nghiêm trọng: ${disc.aspect}`);
          }
        });
      }

      if (matchData.matches?.length > 0) {
        assessment.strengths.push('Mô tả khớp với ảnh thực tế');
      }
    }

    // Tổng hợp từ review sentiment
    if (analyses.reviewSentiment?.success && analyses.reviewSentiment.data) {
      const sentData = analyses.reviewSentiment.data;
      totalScore += sentData.sentimentScore || 0;
      scoreCount++;

      if (sentData.overallSentiment === 'positive') {
        assessment.strengths.push('Đánh giá tích cực từ khách hàng');
      } else if (sentData.overallSentiment === 'negative') {
        assessment.weaknesses.push('Nhiều đánh giá tiêu cực từ khách hàng');
      }

      if (sentData.topIssues?.length > 0) {
        sentData.topIssues.forEach(issue => {
          if (parseFloat(issue.percentage) > 20) {
            assessment.risks.push({
              type: 'customer_complaint',
              level: 'medium',
              details: `${issue.percentage}% khách hàng phản ánh: ${issue.issue}`
            });
          }
        });
      }

      if (sentData.recommendations?.length > 0) {
        assessment.recommendations.push(...sentData.recommendations);
      }
    }

    // Tổng hợp từ multi-image analysis
    if (analyses.multiImageAnalysis?.success && analyses.multiImageAnalysis.data) {
      const multiData = analyses.multiImageAnalysis.data;
      
      if (multiData.consistency?.score < 60) {
        assessment.weaknesses.push('Ảnh sản phẩm không nhất quán');
      }

      if (multiData.professionalismScore >= 80) {
        assessment.strengths.push('Bộ ảnh chuyên nghiệp');
      }
    }

    // Tính overall score
    if (scoreCount > 0) {
      assessment.overallScore = Math.round(totalScore / scoreCount);
    }

    // Xác định quality grade
    if (assessment.overallScore >= 90) {
      assessment.qualityGrade = 'A+ (Xuất sắc)';
    } else if (assessment.overallScore >= 80) {
      assessment.qualityGrade = 'A (Rất tốt)';
    } else if (assessment.overallScore >= 70) {
      assessment.qualityGrade = 'B (Tốt)';
    } else if (assessment.overallScore >= 60) {
      assessment.qualityGrade = 'C (Trung bình)';
    } else if (assessment.overallScore >= 50) {
      assessment.qualityGrade = 'D (Yếu)';
    } else {
      assessment.qualityGrade = 'F (Kém)';
    }

    // Tạo summary
    assessment.summary = this._generateSummary(assessment, product);

    // Loại bỏ duplicates
    assessment.strengths = [...new Set(assessment.strengths)];
    assessment.weaknesses = [...new Set(assessment.weaknesses)];
    assessment.recommendations = [...new Set(assessment.recommendations)];

    return assessment;
  }

  /**
   * Generate summary
   */
  _generateSummary(assessment, product) {
    const { overallScore, qualityGrade, trustScore, strengths, weaknesses, risks } = assessment;
    
    let summary = `Sản phẩm "${product.name}" đạt điểm chất lượng ${overallScore}/100 (${qualityGrade}). `;

    if (trustScore > 0) {
      summary += `Độ tin cậy của mô tả: ${trustScore}/100. `;
    }

    if (strengths.length > 0) {
      summary += `Điểm mạnh: ${strengths.slice(0, 2).join(', ')}. `;
    }

    if (weaknesses.length > 0) {
      summary += `Cần cải thiện: ${weaknesses.slice(0, 2).join(', ')}. `;
    }

    if (risks.length > 0) {
      summary += `Có ${risks.length} rủi ro cần lưu ý.`;
    }

    return summary;
  }

  /**
   * Lưu kết quả phân tích vào database
   */
  async _saveAnalysisResults(product, results) {
    try {
      product.qualityAnalysis = {
        lastAnalyzedAt: new Date(),
        overallScore: results.finalAssessment.overallScore,
        qualityGrade: results.finalAssessment.qualityGrade,
        trustScore: results.finalAssessment.trustScore,
        summary: results.finalAssessment.summary,
        fullReport: results
      };

      await product.save();
      logger.info(`Quality analysis saved for product ${product._id}`);

    } catch (error) {
      logger.error('Failed to save analysis results:', error.message);
    }
  }

  /**
   * Batch analyze products
   */
  async batchAnalyze(productIds, options = {}) {
    const results = [];
    const { concurrency = 3 } = options;

    for (let i = 0; i < productIds.length; i += concurrency) {
      const batch = productIds.slice(i, i + concurrency);
      
      const batchResults = await Promise.allSettled(
        batch.map(id => this.analyzeProduct(id, options))
      );

      batchResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          results.push({
            productId: batch[index],
            success: true,
            data: result.value.data
          });
        } else {
          results.push({
            productId: batch[index],
            success: false,
            error: result.reason.message
          });
        }
      });

      logger.info(`Processed batch ${i / concurrency + 1}, total: ${results.length}/${productIds.length}`);
    }

    return {
      success: true,
      total: productIds.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results
    };
  }

  /**
   * Get vision service based on provider
   */
  _getVisionService() {
    if (this.visionProvider === 'claude') {
      return claudeVisionService;
    }
    return gptVisionService;
  }

  /**
   * Get service info
   */
  getInfo() {
    return {
      service: 'Quality Analyzer',
      visionProvider: this.visionProvider,
      visionServiceInfo: this._getVisionService().getInfo(),
      sentimentServiceInfo: sentimentService.getInfo()
    };
  }
}

module.exports = new QualityAnalyzerService();