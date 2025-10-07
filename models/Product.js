const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Tên sản phẩm là bắt buộc'],
    trim: true,
    maxlength: [200, 'Tên sản phẩm không được vượt quá 200 ký tự']
  },

  category: {
    type: String,
    required: [true, 'Danh mục sản phẩm là bắt buộc'],
    enum: {
      values: [
        'Áo thun', 'Áo sơ mi', 'Áo khoác', 'Quần jean', 'Quần short', 
        'Váy', 'Đầm', 'Giày thể thao', 'Giày da', 'Giày cao gót', 
        'Dép', 'Sandal', 'Túi xách', 'Ví', 'Thắt lưng', 'Mũ', 'Khăn', 'Khác'
      ],
      message: '{VALUE} không phải là danh mục hợp lệ'
    }
  },

  brand: {
    type: String,
    trim: true,
    default: 'No Brand'
  },

  price: {
    type: Number,
    required: [true, 'Giá sản phẩm là bắt buộc'],
    min: [0, 'Giá không thể âm']
  },

  // Product Attributes
  attributes: {
    color: {
      type: [String],
      default: []
    },
    size: {
      type: [String],
      default: []
    },
    material: {
      type: String,
      trim: true
    },
    style: {
      type: String,
      trim: true
    },
    pattern: {
      type: String,
      trim: true
    },
    season: {
      type: String,
      enum: ['Xuân', 'Hạ', 'Thu', 'Đông', 'Cả năm'],
      default: 'Cả năm'
    }
  },

  // Images
  images: [{
    url: {
      type: String,
      required: true
    },
    filename: String,
    isPrimary: {
      type: Boolean,
      default: false
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // AI Analysis Results
  aiAnalysis: {
    visionResult: {
      type: String,
      default: ''
    },
    detectedAttributes: {
      type: Map,
      of: String
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1
    },
    analyzedAt: Date
  },

  // Quality Analysis Results (NEW)
  qualityAnalysis: {
    lastAnalyzedAt: Date,
    overallScore: {
      type: Number,
      min: 0,
      max: 100
    },
    qualityGrade: String,
    trustScore: {
      type: Number,
      min: 0,
      max: 100
    },
    summary: String,
    fullReport: {
      type: mongoose.Schema.Types.Mixed
    }
  },

  // Customer Reviews (for sentiment analysis)
  reviews: [{
    text: String,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    author: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],

  // Status
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive'],
    default: 'draft'
  },

  // User reference (if you have user system)
  userId: {
    type: String,
    index: true
  },

  // Metadata
  views: {
    type: Number,
    default: 0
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
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
productSchema.index({ category: 1, status: 1 });
productSchema.index({ userId: 1, createdAt: -1 });
productSchema.index({ 'attributes.color': 1 });
productSchema.index({ price: 1 });

// Virtual for primary image
productSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary || this.images[0];
});

// Pre-save middleware
productSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Methods
productSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

module.exports = mongoose.model('Product', productSchema);