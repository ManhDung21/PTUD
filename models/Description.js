const mongoose = require('mongoose');

const descriptionSchema = new mongoose.Schema({
  // Reference to Product
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true
  },

  // Generated Content
  title: {
    type: String,
    required: [true, 'Tiêu đề là bắt buộc'],
    trim: true,
    maxlength: [200, 'Tiêu đề không được vượt quá 200 ký tự']
  },

  shortDescription: {
    type: String,
    required: [true, 'Mô tả ngắn là bắt buộc'],
    trim: true,
    maxlength: [500, 'Mô tả ngắn không được vượt quá 500 ký tự']
  },

  fullDescription: {
    type: String,
    required: [true, 'Mô tả đầy đủ là bắt buộc'],
    trim: true
  },

  seoKeywords: [{
    type: String,
    trim: true
  }],

  suggestedCategory: {
    type: String,
    trim: true
  },

  // Generation Metadata
  generationParams: {
    model: {
      type: String,
      required: true
    },
    temperature: Number,
    maxLength: Number,
    trendKeywords: [String],
    language: {
      type: String,
      default: 'vi'
    }
  },

  // Quality Metrics
  quality: {
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    readability: Number,
    seoScore: Number,
    uniqueness: Number
  },

  // User Feedback
  userRating: {
    type: Number,
    min: 1,
    max: 5
  },

  userFeedback: {
    type: String,
    trim: true
  },

  isEdited: {
    type: Boolean,
    default: false
  },

  editedContent: {
    title: String,
    shortDescription: String,
    fullDescription: String
  },

  // Usage Tracking
  isUsed: {
    type: Boolean,
    default: false
  },

  usedAt: Date,

  platform: {
    type: String,
    enum: ['Shopee', 'Lazada', 'Tiki', 'Facebook', 'Instagram', 'TikTok Shop', 'Website', 'Other'],
    default: 'Other'
  },

  // Status
  status: {
    type: String,
    enum: ['generated', 'approved', 'rejected', 'archived'],
    default: 'generated'
  },

  // Timestamps
  generatedAt: {
    type: Date,
    default: Date.now
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
descriptionSchema.index({ productId: 1, createdAt: -1 });
descriptionSchema.index({ status: 1, generatedAt: -1 });
descriptionSchema.index({ 'generationParams.model': 1 });
descriptionSchema.index({ isUsed: 1, platform: 1 });

// Virtual for final content (edited or original)
descriptionSchema.virtual('finalContent').get(function() {
  if (this.isEdited && this.editedContent) {
    return {
      title: this.editedContent.title || this.title,
      shortDescription: this.editedContent.shortDescription || this.shortDescription,
      fullDescription: this.editedContent.fullDescription || this.fullDescription
    };
  }
  return {
    title: this.title,
    shortDescription: this.shortDescription,
    fullDescription: this.fullDescription
  };
});

// Pre-save middleware
descriptionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Methods
descriptionSchema.methods.markAsUsed = function(platform) {
  this.isUsed = true;
  this.usedAt = Date.now();
  if (platform) {
    this.platform = platform;
  }
  return this.save();
};

descriptionSchema.methods.updateRating = function(rating, feedback) {
  this.userRating = rating;
  if (feedback) {
    this.userFeedback = feedback;
  }
  return this.save();
};

// Statics
descriptionSchema.statics.getAverageQuality = async function(model) {
  const result = await this.aggregate([
    { $match: { 'generationParams.model': model } },
    {
      $group: {
        _id: null,
        avgScore: { $avg: '$quality.score' },
        avgReadability: { $avg: '$quality.readability' },
        avgSeoScore: { $avg: '$quality.seoScore' },
        count: { $sum: 1 }
      }
    }
  ]);
  return result[0] || null;
};

descriptionSchema.statics.getUsageStats = async function(startDate, endDate) {
  return await this.aggregate([
    {
      $match: {
        isUsed: true,
        usedAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$platform',
        count: { $sum: 1 },
        avgRating: { $avg: '$userRating' }
      }
    },
    { $sort: { count: -1 } }
  ]);
};

module.exports = mongoose.model('Description', descriptionSchema);