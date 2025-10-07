const express = require('express');
const router = express.Router();
const { upload, handleUploadError } = require('../middleware/upload');
const rateLimit = require('../middleware/rateLimiter');

// Controllers
const productController = require('../controllers/productController');
const trendController = require('../controllers/trendController');
const qualityController = require('../controllers/qualityController');

// ============================================
// PRODUCT ROUTES
// ============================================

/**
 * @route   POST /api/products/process
 * @desc    Process product with AI (upload image + generate description)
 * @access  Public
 */
router.post(
  '/products/process',
  rateLimit({ maxRequests: 5, windowMs: 60000 }), // 5 requests per minute
  upload.single('image'),
  handleUploadError,
  productController.processProduct
);

/**
 * @route   POST /api/products/analyze-image
 * @desc    Analyze image only
 * @access  Public
 */
router.post(
  '/products/analyze-image',
  rateLimit({ maxRequests: 10, windowMs: 60000 }),
  upload.single('image'),
  handleUploadError,
  productController.analyzeImage
);

/**
 * @route   POST /api/products/generate-description
 * @desc    Generate description only (no image)
 * @access  Public
 */
router.post(
  '/products/generate-description',
  rateLimit({ maxRequests: 10, windowMs: 60000 }),
  productController.generateDescription
);

/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Public
 */
router.get('/products', productController.getProducts);

/**
 * @route   GET /api/products/stats
 * @desc    Get statistics
 * @access  Public
 */
router.get('/products/stats', productController.getStatistics);

/**
 * @route   GET /api/products/:id
 * @desc    Get single product
 * @access  Public
 */
router.get('/products/:id', productController.getProduct);

/**
 * @route   PUT /api/products/:id
 * @desc    Update product
 * @access  Public
 */
router.put('/products/:id', productController.updateProduct);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product
 * @access  Public
 */
router.delete('/products/:id', productController.deleteProduct);

/**
 * @route   POST /api/products/:id/regenerate
 * @desc    Regenerate description for product
 * @access  Public
 */
router.post(
  '/products/:id/regenerate',
  rateLimit({ maxRequests: 5, windowMs: 60000 }),
  productController.regenerateDescription
);

// ============================================
// TREND ROUTES
// ============================================

/**
 * @route   POST /api/trends/crawl/tiktok
 * @desc    Crawl trends from TikTok
 * @access  Public
 */
router.post(
  '/trends/crawl/tiktok',
  rateLimit({ maxRequests: 2, windowMs: 300000 }), // 2 requests per 5 minutes
  trendController.crawlTikTok
);

/**
 * @route   POST /api/trends/crawl/facebook
 * @desc    Crawl trends from Facebook
 * @access  Public
 */
router.post(
  '/trends/crawl/facebook',
  rateLimit({ maxRequests: 2, windowMs: 300000 }),
  trendController.crawlFacebook
);

/**
 * @route   GET /api/trends
 * @desc    Get active trends
 * @access  Public
 */
router.get('/trends', trendController.getTrends);

/**
 * @route   GET /api/trends/keywords
 * @desc    Get top keywords
 * @access  Public
 */
router.get('/trends/keywords', trendController.getTopKeywords);

/**
 * @route   GET /api/trends/hashtags
 * @desc    Get top hashtags
 * @access  Public
 */
router.get('/trends/hashtags', trendController.getTopHashtags);

/**
 * @route   GET /api/trends/stats
 * @desc    Get trend statistics
 * @access  Public
 */
router.get('/trends/stats', trendController.getTrendStats);

/**
 * @route   GET /api/trends/:id
 * @desc    Get single trend
 * @access  Public
 */
router.get('/trends/:id', trendController.getTrend);

/**
 * @route   DELETE /api/trends/:id
 * @desc    Delete trend
 * @access  Public
 */
router.delete('/trends/:id', trendController.deleteTrend);

/**
 * @route   POST /api/trends/cleanup
 * @desc    Cleanup expired trends
 * @access  Public
 */
router.post('/trends/cleanup', trendController.cleanupExpired);

/**
 * @route   POST /api/trends/schedule/start
 * @desc    Start scheduled crawling
 * @access  Public
 */
router.post('/trends/schedule/start', trendController.startSchedule);

/**
 * @route   POST /api/trends/schedule/stop
 * @desc    Stop scheduled crawling
 * @access  Public
 */
router.post('/trends/schedule/stop', trendController.stopSchedule);

// ============================================
// QUALITY ANALYZER ROUTES
// ============================================

/**
 * @route   POST /api/quality/analyze/:productId
 * @desc    Analyze product quality
 * @access  Public
 */
router.post(
  '/quality/analyze/:productId',
  rateLimit({ maxRequests: 3, windowMs: 60000 }), // 3 requests per minute
  qualityController.analyzeProduct
);

/**
 * @route   POST /api/quality/batch-analyze
 * @desc    Batch analyze multiple products
 * @access  Public
 */
router.post(
  '/quality/batch-analyze',
  rateLimit({ maxRequests: 1, windowMs: 300000 }), // 1 request per 5 minutes
  qualityController.batchAnalyze
);

/**
 * @route   GET /api/quality/report/:productId
 * @desc    Get quality analysis report
 * @access  Public
 */
router.get('/quality/report/:productId', qualityController.getQualityReport);

/**
 * @route   POST /api/quality/compare
 * @desc    Compare quality of multiple products
 * @access  Public
 */
router.post('/quality/compare', qualityController.compareProducts);

/**
 * @route   GET /api/quality/statistics
 * @desc    Get quality statistics
 * @access  Public
 */
router.get('/quality/statistics', qualityController.getStatistics);

/**
 * @route   DELETE /api/quality/report/:productId
 * @desc    Delete quality analysis report
 * @access  Public
 */
router.delete('/quality/report/:productId', qualityController.deleteQualityReport);

/**
 * @route   GET /api/quality/info
 * @desc    Get quality analyzer service info
 * @access  Public
 */
router.get('/quality/info', qualityController.getServiceInfo);

// ============================================
// HEALTH CHECK
// ============================================

/**
 * @route   GET /api/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

module.exports = router;