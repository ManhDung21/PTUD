const trendCrawlerService = require('../services/trendCrawlerService');
const Trend = require('../models/Trend');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @desc    Crawl trends from TikTok
 * @route   POST /api/trends/crawl/tiktok
 * @access  Public
 */
exports.crawlTikTok = asyncHandler(async (req, res) => {
  const { category = 'fashion' } = req.body;

  console.log(`Starting TikTok crawl for category: ${category}`);

  // Run crawling in background
  trendCrawlerService.crawlTikTok(category)
    .then(result => {
      console.log('TikTok crawl completed:', result.success ? 'Success' : 'Failed');
    })
    .catch(err => {
      console.error('TikTok crawl error:', err);
    });

  res.json({
    success: true,
    message: 'Đã bắt đầu crawl trends từ TikTok. Quá trình sẽ chạy trong background.',
    note: 'Kết quả sẽ có sẵn sau vài phút. Sử dụng GET /api/trends để xem.'
  });
});

/**
 * @desc    Crawl trends from Facebook
 * @route   POST /api/trends/crawl/facebook
 * @access  Public
 */
exports.crawlFacebook = asyncHandler(async (req, res) => {
  const { category = 'fashion' } = req.body;

  console.log(`Starting Facebook crawl for category: ${category}`);

  // Run crawling in background
  trendCrawlerService.crawlFacebook(category)
    .then(result => {
      console.log('Facebook crawl completed:', result.success ? 'Success' : 'Failed');
    })
    .catch(err => {
      console.error('Facebook crawl error:', err);
    });

  res.json({
    success: true,
    message: 'Đã bắt đầu crawl trends từ Facebook. Quá trình sẽ chạy trong background.',
    note: 'Kết quả sẽ có sẵn sau vài phút. Sử dụng GET /api/trends để xem.'
  });
});

/**
 * @desc    Get active trends
 * @route   GET /api/trends
 * @access  Public
 */
exports.getTrends = asyncHandler(async (req, res) => {
  const {
    platform,
    category = 'fashion',
    limit = 10
  } = req.query;

  let trends;

  if (platform) {
    const result = await trendCrawlerService.getActiveTrends(
      platform,
      category,
      parseInt(limit)
    );
    trends = result.data;
  } else {
    // Get from all platforms
    trends = await Trend.find({
      category,
      status: 'active',
      expiresAt: { $gt: Date.now() }
    })
    .sort({ 'metrics.trendingScore': -1, createdAt: -1 })
    .limit(parseInt(limit));
  }

  res.json({
    success: true,
    data: trends
  });
});

/**
 * @desc    Get top keywords
 * @route   GET /api/trends/keywords
 * @access  Public
 */
exports.getTopKeywords = asyncHandler(async (req, res) => {
  const {
    platform,
    category = 'fashion',
    limit = 20
  } = req.query;

  if (!platform) {
    return res.status(400).json({
      success: false,
      error: 'Platform parameter is required'
    });
  }

  const result = await trendCrawlerService.getTopKeywords(
    platform,
    category,
    parseInt(limit)
  );

  res.json({
    success: true,
    data: result.data
  });
});

/**
 * @desc    Get top hashtags
 * @route   GET /api/trends/hashtags
 * @access  Public
 */
exports.getTopHashtags = asyncHandler(async (req, res) => {
  const {
    platform,
    category = 'fashion',
    limit = 20
  } = req.query;

  const query = {
    category,
    status: 'active',
    expiresAt: { $gt: Date.now() }
  };

  if (platform) {
    query.platform = platform;
  }

  const trends = await Trend.find(query);

  // Aggregate hashtags from all trends
  const hashtagMap = new Map();
  
  trends.forEach(trend => {
    trend.hashtags.forEach(h => {
      const existing = hashtagMap.get(h.tag);
      if (existing) {
        existing.count += h.count;
        existing.engagement += h.engagement;
      } else {
        hashtagMap.set(h.tag, { ...h.toObject() });
      }
    });
  });

  const topHashtags = Array.from(hashtagMap.values())
    .sort((a, b) => b.engagement - a.engagement)
    .slice(0, parseInt(limit));

  res.json({
    success: true,
    data: topHashtags
  });
});

/**
 * @desc    Get trend by ID
 * @route   GET /api/trends/:id
 * @access  Public
 */
exports.getTrend = asyncHandler(async (req, res) => {
  const trend = await Trend.findById(req.params.id);

  if (!trend) {
    return res.status(404).json({
      success: false,
      error: 'Không tìm thấy trend'
    });
  }

  res.json({
    success: true,
    data: trend
  });
});

/**
 * @desc    Delete trend
 * @route   DELETE /api/trends/:id
 * @access  Public
 */
exports.deleteTrend = asyncHandler(async (req, res) => {
  const trend = await Trend.findById(req.params.id);

  if (!trend) {
    return res.status(404).json({
      success: false,
      error: 'Không tìm thấy trend'
    });
  }

  await trend.deleteOne();

  res.json({
    success: true,
    message: 'Đã xóa trend'
  });
});

/**
 * @desc    Cleanup expired trends
 * @route   POST /api/trends/cleanup
 * @access  Public
 */
exports.cleanupExpired = asyncHandler(async (req, res) => {
  const result = await trendCrawlerService.cleanupExpired();

  res.json({
    success: true,
    message: `Đã dọn dẹp ${result.count} trends hết hạn`
  });
});

/**
 * @desc    Start scheduled crawling
 * @route   POST /api/trends/schedule/start
 * @access  Public
 */
exports.startSchedule = asyncHandler(async (req, res) => {
  const { intervalHours = 24 } = req.body;

  trendCrawlerService.startScheduledCrawling(intervalHours * 60 * 60 * 1000);

  res.json({
    success: true,
    message: `Đã bắt đầu crawl tự động mỗi ${intervalHours} giờ`
  });
});

/**
 * @desc    Stop scheduled crawling
 * @route   POST /api/trends/schedule/stop
 * @access  Public
 */
exports.stopSchedule = asyncHandler(async (req, res) => {
  trendCrawlerService.stopScheduledCrawling();

  res.json({
    success: true,
    message: 'Đã dừng crawl tự động'
  });
});

/**
 * @desc    Get trend statistics
 * @route   GET /api/trends/stats
 * @access  Public
 */
exports.getTrendStats = asyncHandler(async (req, res) => {
  const stats = await Trend.aggregate([
    {
      $match: {
        status: 'active',
        expiresAt: { $gt: new Date() }
      }
    },
    {
      $group: {
        _id: {
          platform: '$platform',
          category: '$category'
        },
        count: { $sum: 1 },
        avgTrendingScore: { $avg: '$metrics.trendingScore' },
        totalKeywords: { $sum: { $size: '$keywords' } },
        totalHashtags: { $sum: { $size: '$hashtags' } }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  res.json({
    success: true,
    data: stats
  });
});