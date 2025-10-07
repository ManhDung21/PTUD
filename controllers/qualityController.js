/**
 * Quality Analyzer Controller
 * Xử lý các API requests cho quality analysis
 */

const qualityAnalyzerService = require('../services/qualityAnalyzerService');
const Product = require('../models/Product');
const logger = require('../utils/logger');

/**
 * Phân tích chất lượng một sản phẩm
 * POST /api/quality/analyze/:productId
 */
exports.analyzeProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const options = {
      includeImageAnalysis: req.body.includeImageAnalysis !== false,
      includeDescriptionComparison: req.body.includeDescriptionComparison !== false,
      includeReviewAnalysis: req.body.includeReviewAnalysis !== false,
      includeMultiImageAnalysis: req.body.includeMultiImageAnalysis === true
    };

    logger.info(`Analyzing product quality: ${productId}`);

    const result = await qualityAnalyzerService.analyzeProduct(productId, options);

    res.json({
      success: true,
      message: 'Product quality analyzed successfully',
      data: result.data
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Phân tích batch nhiều sản phẩm
 * POST /api/quality/batch-analyze
 */
exports.batchAnalyze = async (req, res, next) => {
  try {
    const { productIds, concurrency = 3, ...options } = req.body;

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'productIds array is required'
      });
    }

    logger.info(`Batch analyzing ${productIds.length} products`);

    const result = await qualityAnalyzerService.batchAnalyze(productIds, {
      concurrency,
      ...options
    });

    res.json({
      success: true,
      message: `Analyzed ${result.successful}/${result.total} products successfully`,
      data: result
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Lấy kết quả phân tích của một sản phẩm
 * GET /api/quality/report/:productId
 */
exports.getQualityReport = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (!product.qualityAnalysis) {
      return res.status(404).json({
        success: false,
        message: 'No quality analysis found for this product'
      });
    }

    res.json({
      success: true,
      data: {
        productId: product._id,
        productName: product.name,
        analysis: product.qualityAnalysis
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * So sánh chất lượng nhiều sản phẩm
 * POST /api/quality/compare
 */
exports.compareProducts = async (req, res, next) => {
  try {
    const { productIds } = req.body;

    if (!productIds || !Array.isArray(productIds) || productIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'At least 2 product IDs are required for comparison'
      });
    }

    const products = await Product.find({
      _id: { $in: productIds },
      'qualityAnalysis.overallScore': { $exists: true }
    });

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No analyzed products found'
      });
    }

    const comparison = products.map(product => ({
      productId: product._id,
      productName: product.name,
      category: product.category,
      price: product.price,
      overallScore: product.qualityAnalysis.overallScore,
      qualityGrade: product.qualityAnalysis.qualityGrade,
      trustScore: product.qualityAnalysis.trustScore,
      summary: product.qualityAnalysis.summary
    }));

    // Sắp xếp theo score
    comparison.sort((a, b) => b.overallScore - a.overallScore);

    res.json({
      success: true,
      data: {
        totalProducts: comparison.length,
        bestProduct: comparison[0],
        worstProduct: comparison[comparison.length - 1],
        averageScore: comparison.reduce((sum, p) => sum + p.overallScore, 0) / comparison.length,
        products: comparison
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Lấy thống kê chất lượng
 * GET /api/quality/statistics
 */
exports.getStatistics = async (req, res, next) => {
  try {
    const { category, minScore, maxScore } = req.query;

    const filter = {
      'qualityAnalysis.overallScore': { $exists: true }
    };

    if (category) {
      filter.category = category;
    }

    if (minScore) {
      filter['qualityAnalysis.overallScore'] = { 
        ...filter['qualityAnalysis.overallScore'],
        $gte: parseInt(minScore) 
      };
    }

    if (maxScore) {
      filter['qualityAnalysis.overallScore'] = { 
        ...filter['qualityAnalysis.overallScore'],
        $lte: parseInt(maxScore) 
      };
    }

    const products = await Product.find(filter);

    if (products.length === 0) {
      return res.json({
        success: true,
        data: {
          totalProducts: 0,
          message: 'No analyzed products found'
        }
      });
    }

    const scores = products.map(p => p.qualityAnalysis.overallScore);
    const trustScores = products.map(p => p.qualityAnalysis.trustScore || 0);

    const gradeDistribution = {};
    products.forEach(p => {
      const grade = p.qualityAnalysis.qualityGrade;
      gradeDistribution[grade] = (gradeDistribution[grade] || 0) + 1;
    });

    const statistics = {
      totalProducts: products.length,
      qualityScores: {
        average: scores.reduce((a, b) => a + b, 0) / scores.length,
        min: Math.min(...scores),
        max: Math.max(...scores),
        median: this._calculateMedian(scores)
      },
      trustScores: {
        average: trustScores.reduce((a, b) => a + b, 0) / trustScores.length,
        min: Math.min(...trustScores),
        max: Math.max(...trustScores)
      },
      gradeDistribution,
      topProducts: products
        .sort((a, b) => b.qualityAnalysis.overallScore - a.qualityAnalysis.overallScore)
        .slice(0, 10)
        .map(p => ({
          id: p._id,
          name: p.name,
          score: p.qualityAnalysis.overallScore,
          grade: p.qualityAnalysis.qualityGrade
        })),
      bottomProducts: products
        .sort((a, b) => a.qualityAnalysis.overallScore - b.qualityAnalysis.overallScore)
        .slice(0, 10)
        .map(p => ({
          id: p._id,
          name: p.name,
          score: p.qualityAnalysis.overallScore,
          grade: p.qualityAnalysis.qualityGrade
        }))
    };

    res.json({
      success: true,
      data: statistics
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Xóa kết quả phân tích
 * DELETE /api/quality/report/:productId
 */
exports.deleteQualityReport = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    product.qualityAnalysis = undefined;
    await product.save();

    res.json({
      success: true,
      message: 'Quality analysis deleted successfully'
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Lấy thông tin service
 * GET /api/quality/info
 */
exports.getServiceInfo = async (req, res, next) => {
  try {
    const info = qualityAnalyzerService.getInfo();

    res.json({
      success: true,
      data: info
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Helper: Calculate median
 */
exports._calculateMedian = (numbers) => {
  const sorted = numbers.slice().sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }

  return sorted[middle];
};