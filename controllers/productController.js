const aiService = require('../services/aiService');
const Product = require('../models/Product');
const Description = require('../models/Description');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @desc    Process product with AI (image + description)
 * @route   POST /api/products/process
 * @access  Public
 */
exports.processProduct = asyncHandler(async (req, res) => {
  // Check if file uploaded
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: 'Vui lòng upload ảnh sản phẩm'
    });
  }

  const {
    productName,
    category,
    brand,
    price,
    color,
    size,
    material,
    style,
    pattern,
    trendKeywords
  } = req.body;

  // Validate required fields
  if (!productName) {
    return res.status(400).json({
      success: false,
      error: 'Tên sản phẩm là bắt buộc'
    });
  }

  // Prepare attributes
  const attributes = {
    color: color ? (Array.isArray(color) ? color : color.split(',').map(c => c.trim())) : [],
    size: size ? (Array.isArray(size) ? size : size.split(',').map(s => s.trim())) : [],
    material: material || '',
    style: style || '',
    pattern: pattern || ''
  };

  // Prepare trend keywords
  const trends = trendKeywords 
    ? (Array.isArray(trendKeywords) ? trendKeywords : trendKeywords.split(',').map(t => t.trim()))
    : [];

  // Process with AI
  const result = await aiService.processProduct({
    imagePath: req.file.path,
    productName,
    category,
    brand,
    price: parseFloat(price) || 0,
    attributes,
    trendKeywords: trends,
    language: 'vi',
    saveToDb: true
  });

  if (!result.success) {
    return res.status(500).json(result);
  }

  res.status(201).json({
    success: true,
    message: 'Xử lý sản phẩm thành công',
    data: {
      product: result.data.product,
      description: result.data.descriptionRecord,
      imageAnalysis: result.data.imageAnalysis,
      generatedContent: {
        title: result.data.description.title,
        shortDescription: result.data.description.shortDescription,
        fullDescription: result.data.description.fullDescription,
        seoKeywords: result.data.description.seoKeywords,
        quality: result.data.description.quality
      }
    }
  });
});

/**
 * @desc    Analyze image only
 * @route   POST /api/products/analyze-image
 * @access  Public
 */
exports.analyzeImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: 'Vui lòng upload ảnh'
    });
  }

  const result = await aiService.analyzeImageOnly(req.file.path, 'vi');

  res.json({
    success: true,
    message: 'Phân tích ảnh thành công',
    data: result.data
  });
});

/**
 * @desc    Generate description only
 * @route   POST /api/products/generate-description
 * @access  Public
 */
exports.generateDescription = asyncHandler(async (req, res) => {
  const {
    productName,
    category,
    brand,
    price,
    attributes,
    imageAnalysis,
    trendKeywords
  } = req.body;

  if (!productName || !category) {
    return res.status(400).json({
      success: false,
      error: 'Tên sản phẩm và danh mục là bắt buộc'
    });
  }

  const result = await aiService.generateDescriptionOnly({
    productName,
    category,
    brand,
    price: parseFloat(price) || 0,
    attributes: attributes || {},
    imageAnalysis: imageAnalysis || '',
    trendKeywords: trendKeywords || [],
    language: 'vi'
  });

  res.json({
    success: true,
    message: 'Tạo mô tả thành công',
    data: result.data
  });
});

/**
 * @desc    Get all products
 * @route   GET /api/products
 * @access  Public
 */
exports.getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    category,
    status,
    sortBy = 'createdAt',
    order = 'desc'
  } = req.query;

  const query = {};
  if (category) query.category = category;
  if (status) query.status = status;

  const products = await Product.find(query)
    .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();

  const count = await Product.countDocuments(query);

  res.json({
    success: true,
    data: products,
    pagination: {
      total: count,
      page: parseInt(page),
      pages: Math.ceil(count / limit)
    }
  });
});

/**
 * @desc    Get single product
 * @route   GET /api/products/:id
 * @access  Public
 */
exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      error: 'Không tìm thấy sản phẩm'
    });
  }

  // Get descriptions for this product
  const descriptions = await Description.find({ productId: product._id })
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    success: true,
    data: {
      product,
      descriptions
    }
  });
});

/**
 * @desc    Update product
 * @route   PUT /api/products/:id
 * @access  Public
 */
exports.updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      error: 'Không tìm thấy sản phẩm'
    });
  }

  product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  res.json({
    success: true,
    data: product
  });
});

/**
 * @desc    Delete product
 * @route   DELETE /api/products/:id
 * @access  Public
 */
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      error: 'Không tìm thấy sản phẩm'
    });
  }

  await product.deleteOne();

  // Also delete associated descriptions
  await Description.deleteMany({ productId: product._id });

  res.json({
    success: true,
    message: 'Đã xóa sản phẩm'
  });
});

/**
 * @desc    Regenerate description for product
 * @route   POST /api/products/:id/regenerate
 * @access  Public
 */
exports.regenerateDescription = asyncHandler(async (req, res) => {
  const { trendKeywords } = req.body;

  const result = await aiService.regenerateDescription(
    req.params.id,
    { trendKeywords: trendKeywords || [] }
  );

  if (!result.success) {
    return res.status(500).json(result);
  }

  res.json({
    success: true,
    message: 'Đã tạo lại mô tả',
    data: result.data
  });
});

/**
 * @desc    Get statistics
 * @route   GET /api/products/stats
 * @access  Public
 */
exports.getStatistics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const end = endDate ? new Date(endDate) : new Date();

  const stats = await aiService.getStatistics(start, end);

  res.json({
    success: true,
    data: stats
  });
});