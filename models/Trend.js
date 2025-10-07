const mongoose = require('mongoose');

const trendSchema = new mongoose.Schema({
  // Platform Information
  platform: {
    type: String,
    required: true,
    enum: ['Facebook', 'TikTok', 'Instagram', 'Twitter', 'YouTube'],
    index: true
  },

  // Category
  category: {
    type: String,
    required: true,
    enum: ['fashion', 'shoes', 'accessories', 'beauty', 'lifestyle', 'general'],
    default: 'fashion',
    index: true
  },

  // Trend Data
  keywords: [{
    keyword: {
      type: String,
      required: true,
      trim: true
    },
    frequency: {
      type: Number,
      default: 1
    },
    score: {
      type: Number,
      default: 0
    }
  }],

  hashtags: [{
    tag: {
      type: String,
      required: true,
      trim: true
    },
    count: {
      type: Number,
      default: 1
    },
    engagement: {
      type: Number,
      default: 0
    }
  }],

  // Popular Content
  popularPosts: [{
    postId: String,
    content: String,
    author: String,
    likes: Number,
    shares: Number,
    comments: Number,
    url: String,
    postedAt: Date
  }],

  // Trend Metrics
  metrics: {
    totalPosts: {
      type: Number,
      default: 0
    },
    totalEngagement: {
      type: Number,
      default: 0
    },
    growthRate: {
      type: Number,
      default: 0
    },
    trendingScore: {
      type: Number,
      default: 0
    }
  },

  // Time Period
  period: {
    start: {
      type: Date,
      required: true
    },
    end: {
      type: Date,
      required: true
    }
  },

  // Crawl Information
  crawlInfo: {
    method: {
      type: String,
      enum: ['api', 'scraping', 'manual'],
      default: 'scraping'
    },
    duration: Number, // in seconds
    itemsCollected: Number,
    errors: [String],
    lastCrawlAt: Date
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'expired', 'archived'],
    default: 'active',
    index: true
  },

  // Validity
  expiresAt: {
    type: Date,
    required: true,
    index: true
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },

  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound indexes
trendSchema.index({ platform: 1, category: 1, status: 1 });
trendSchema.index({ createdAt: -1, status: 1 });
trendSchema.index({ expiresAt: 1 });

// Virtual for top keywords
trendSchema.virtual('topKeywords').get(function() {
  return this.keywords
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(k => k.keyword);
});

// Virtual for top hashtags
trendSchema.virtual('topHashtags').get(function() {
  return this.hashtags
    .sort((a, b) => b.engagement - a.engagement)
    .slice(0, 10)
    .map(h => h.tag);
});

// Pre-save middleware
trendSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-expire old trends (7 days)
  if (!this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }
  
  // Check if expired
  if (this.expiresAt < Date.now()) {
    this.status = 'expired';
  }
  
  next();
});

// Methods
trendSchema.methods.addKeyword = function(keyword, frequency = 1, score = 0) {
  const existing = this.keywords.find(k => k.keyword === keyword);
  if (existing) {
    existing.frequency += frequency;
    existing.score = Math.max(existing.score, score);
  } else {
    this.keywords.push({ keyword, frequency, score });
  }
  return this.save();
};

trendSchema.methods.addHashtag = function(tag, count = 1, engagement = 0) {
  const existing = this.hashtags.find(h => h.tag === tag);
  if (existing) {
    existing.count += count;
    existing.engagement += engagement;
  } else {
    this.hashtags.push({ tag, count, engagement });
  }
  return this.save();
};

trendSchema.methods.calculateTrendingScore = function() {
  const keywordScore = this.keywords.reduce((sum, k) => sum + k.score, 0);
  const hashtagScore = this.hashtags.reduce((sum, h) => sum + h.engagement, 0);
  const recencyScore = Math.max(0, 100 - (Date.now() - this.createdAt) / (24 * 60 * 60 * 1000));
  
  this.metrics.trendingScore = (keywordScore * 0.4 + hashtagScore * 0.4 + recencyScore * 0.2);
  return this.save();
};

// Statics
trendSchema.statics.getActiveTrends = async function(platform, category, limit = 10) {
  return await this.find({
    platform,
    category,
    status: 'active',
    expiresAt: { $gt: Date.now() }
  })
  .sort({ 'metrics.trendingScore': -1, createdAt: -1 })
  .limit(limit);
};

trendSchema.statics.getTopKeywords = async function(platform, category, limit = 20) {
  const trends = await this.find({
    platform,
    category,
    status: 'active',
    expiresAt: { $gt: Date.now() }
  });

  const keywordMap = new Map();
  
  trends.forEach(trend => {
    trend.keywords.forEach(k => {
      const existing = keywordMap.get(k.keyword);
      if (existing) {
        existing.frequency += k.frequency;
        existing.score += k.score;
      } else {
        keywordMap.set(k.keyword, { ...k.toObject() });
      }
    });
  });

  return Array.from(keywordMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

trendSchema.statics.cleanupExpired = async function() {
  const result = await this.updateMany(
    { expiresAt: { $lt: Date.now() }, status: 'active' },
    { $set: { status: 'expired' } }
  );
  return result.modifiedCount;
};

module.exports = mongoose.model('Trend', trendSchema);