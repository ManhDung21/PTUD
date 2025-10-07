/**
 * Demo Server - Chạy không cần MongoDB
 * Dùng để test API và giao diện
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 5000;

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Mock data
let mockProducts = [
  {
    id: '1',
    name: 'Áo thun nam basic',
    category: 'Clothing',
    price: 199000,
    images: ['https://via.placeholder.com/300'],
    aiAnalysis: {
      visionResult: 'Áo thun nam màu trắng, thiết kế basic, chất liệu cotton',
      confidence: 0.95
    },
    description: {
      title: 'Áo Thun Nam Basic Cotton Cao Cấp',
      shortDescription: 'Áo thun nam thiết kế basic, chất liệu cotton thoáng mát',
      fullDescription: 'Áo thun nam với thiết kế basic đơn giản nhưng không kém phần sang trọng...',
      seoKeywords: ['áo thun nam', 'áo basic', 'cotton']
    },
    qualityScore: 8.5,
    createdAt: new Date()
  },
  {
    id: '2',
    name: 'Giày sneaker nữ',
    category: 'Shoes',
    price: 450000,
    images: ['https://via.placeholder.com/300'],
    aiAnalysis: {
      visionResult: 'Giày sneaker nữ màu trắng, đế cao su',
      confidence: 0.92
    },
    description: {
      title: 'Giày Sneaker Nữ Thời Trang',
      shortDescription: 'Giày sneaker nữ thiết kế trẻ trung, năng động',
      fullDescription: 'Giày sneaker nữ với thiết kế hiện đại, phù hợp cho mọi hoạt động...',
      seoKeywords: ['giày sneaker', 'giày nữ', 'giày thể thao']
    },
    qualityScore: 9.0,
    createdAt: new Date()
  }
];

let mockTrends = [
  {
    id: '1',
    platform: 'TikTok',
    category: 'Fashion',
    keywords: [
      { keyword: 'áo oversized', frequency: 1250, score: 95 },
      { keyword: 'quần baggy', frequency: 980, score: 88 },
      { keyword: 'phong cách y2k', frequency: 850, score: 82 }
    ],
    hashtags: [
      { tag: '#fashion', count: 5000, engagement: 15000 },
      { tag: '#ootd', count: 3500, engagement: 12000 }
    ],
    metrics: {
      trendingScore: 92,
      totalPosts: 15000
    },
    createdAt: new Date()
  }
];

// Mock quality analysis data
let mockQualityAnalyses = [
  {
    id: '1',
    productId: '1',
    overallScore: 8.5,
    imageQuality: {
      resolution: 'high',
      clarity: 9.0,
      lighting: 8.5,
      composition: 8.0
    },
    descriptionQuality: {
      completeness: 8.5,
      accuracy: 9.0,
      seoOptimization: 8.0
    },
    sentiment: {
      score: 0.85,
      label: 'positive',
      keywords: ['chất lượng', 'đẹp', 'thoải mái']
    },
    recommendations: [
      'Thêm nhiều góc chụp sản phẩm',
      'Bổ sung thông tin về chất liệu',
      'Tối ưu hóa từ khóa SEO'
    ],
    analyzedAt: new Date()
  }
];

// ============================================================
// ROUTES
// ============================================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: 'demo',
    message: 'Server đang chạy ở chế độ demo (không cần MongoDB)',
    timestamp: new Date(),
    endpoints: {
      products: '/api/products',
      trends: '/api/trends',
      quality: '/api/quality'
    }
  });
});

// ============================================================
// PRODUCT ROUTES
// ============================================================

// Get all products
app.get('/api/products', (req, res) => {
  res.json({
    success: true,
    count: mockProducts.length,
    data: mockProducts
  });
});

// Get product by ID
app.get('/api/products/:id', (req, res) => {
  const product = mockProducts.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy sản phẩm'
    });
  }
  res.json({
    success: true,
    data: product
  });
});

// Create product (mock)
app.post('/api/products', (req, res) => {
  const { name, category, price, features } = req.body;
  
  // Generate AI description based on input
  const aiDescription = generateMockDescription(name, category, price, features);
  
  const newProduct = {
    id: String(mockProducts.length + 1),
    name: name || 'Sản phẩm mới',
    category: category || 'Other',
    price: price || 0,
    features: features || [],
    description: aiDescription,
    ai_description: aiDescription,
    images: req.body.images || [],
    aiAnalysis: {
      visionResult: 'Đang phân tích...',
      confidence: 0.95
    },
    qualityScore: Math.floor(Math.random() * 20) + 80,
    createdAt: new Date()
  };
  
  mockProducts.push(newProduct);
  
  res.status(201).json({
    success: true,
    message: 'Tạo sản phẩm thành công (demo mode)',
    data: newProduct
  });
});

// Helper function to generate mock AI description
function generateMockDescription(name, category, price, features) {
  const categoryDescriptions = {
    fashion: 'Sản phẩm thời trang cao cấp với thiết kế hiện đại, phù hợp cho mọi phong cách.',
    electronics: 'Thiết bị điện tử công nghệ tiên tiến, hiệu suất vượt trội.',
    home: 'Sản phẩm gia dụng tiện ích, chất lượng cao, bền bỉ theo thời gian.',
    beauty: 'Sản phẩm làm đẹp an toàn, hiệu quả, được nhiều người tin dùng.',
    sports: 'Dụng cụ thể thao chuyên nghiệp, hỗ trợ tối đa cho hoạt động luyện tập.',
    food: 'Thực phẩm chất lượng cao, đảm bảo vệ sinh an toàn thực phẩm.'
  };
  
  const baseDesc = categoryDescriptions[category] || 'Sản phẩm chất lượng cao, đáp ứng mọi nhu cầu của bạn.';
  
  let description = `🌟 **${name}** - ${baseDesc}\n\n`;
  description += `💰 **Giá:** ${new Intl.NumberFormat('vi-VN').format(price)} VNĐ\n\n`;
  
  if (features && features.length > 0) {
    description += `✨ **Đặc điểm nổi bật:**\n`;
    features.forEach(feature => {
      description += `• ${feature}\n`;
    });
    description += '\n';
  }
  
  description += `📦 **Cam kết:**\n`;
  description += `• Sản phẩm chính hãng 100%\n`;
  description += `• Bảo hành đầy đủ theo quy định\n`;
  description += `• Giao hàng nhanh chóng toàn quốc\n`;
  description += `• Hỗ trợ đổi trả trong 7 ngày\n\n`;
  
  description += `🎯 Đặt hàng ngay để nhận ưu đãi hấp dẫn!`;
  
  return description;
}

// Process product with AI (mock)
app.post('/api/products/process', (req, res) => {
  setTimeout(() => {
    res.json({
      success: true,
      message: 'Xử lý sản phẩm thành công (demo mode)',
      data: {
        productId: String(mockProducts.length + 1),
        aiAnalysis: {
          visionResult: 'Sản phẩm thời trang cao cấp, thiết kế hiện đại',
          confidence: 0.93,
          detectedAttributes: {
            category: 'Fashion',
            color: ['Trắng', 'Đen'],
            style: 'Modern'
          }
        },
        description: {
          title: 'Sản Phẩm Thời Trang Cao Cấp',
          shortDescription: 'Thiết kế hiện đại, chất lượng cao',
          fullDescription: 'Sản phẩm với thiết kế hiện đại, chất liệu cao cấp, phù hợp cho mọi dịp...',
          seoKeywords: ['thời trang', 'cao cấp', 'hiện đại']
        }
      }
    });
  }, 2000); // Simulate AI processing time
});

// ============================================================
// TREND ROUTES
// ============================================================

// Get all trends
app.get('/api/trends', (req, res) => {
  // Convert mock trends to simpler format for frontend
  const simpleTrends = [
    {
      id: '1',
      keyword: 'áo thun oversized',
      platform: 'tiktok',
      engagement: 15420,
      trend_score: 92,
      trendScore: 92
    },
    {
      id: '2',
      keyword: 'quần baggy',
      platform: 'tiktok',
      engagement: 9800,
      trend_score: 88,
      trendScore: 88
    },
    {
      id: '3',
      keyword: 'giày sneaker trắng',
      platform: 'facebook',
      engagement: 12350,
      trend_score: 85,
      trendScore: 85
    }
  ];
  
  res.json({
    success: true,
    count: simpleTrends.length,
    data: simpleTrends
  });
});

// Crawl TikTok trends (mock)
app.post('/api/trends/crawl/tiktok', (req, res) => {
  const { keyword } = req.body;
  
  res.json({
    success: true,
    message: 'Tìm kiếm xu hướng thành công (demo mode)',
    data: {
      id: String(Date.now()),
      keyword: keyword || 'trending',
      platform: 'tiktok',
      engagement: Math.floor(Math.random() * 20000) + 5000,
      trend_score: Math.floor(Math.random() * 30) + 70,
      trendScore: Math.floor(Math.random() * 30) + 70,
      createdAt: new Date()
    }
  });
});

// Crawl Facebook trends (mock)
app.post('/api/trends/crawl/facebook', (req, res) => {
  const { keyword } = req.body;
  
  res.json({
    success: true,
    message: 'Tìm kiếm xu hướng thành công (demo mode)',
    data: {
      id: String(Date.now()),
      keyword: keyword || 'trending',
      platform: 'facebook',
      engagement: Math.floor(Math.random() * 20000) + 5000,
      trend_score: Math.floor(Math.random() * 30) + 70,
      trendScore: Math.floor(Math.random() * 30) + 70,
      createdAt: new Date()
    }
  });
});

// ============================================================
// QUALITY ANALYZER ROUTES
// ============================================================

// Get quality statistics
app.get('/api/quality/statistics', (req, res) => {
  res.json({
    success: true,
    data: {
      totalAnalyses: mockQualityAnalyses.length,
      averageScore: 8.5,
      highQualityCount: 1,
      mediumQualityCount: 1,
      lowQualityCount: 0,
      recentAnalyses: mockQualityAnalyses.slice(0, 5)
    }
  });
});

// Analyze product quality (mock) - with file upload support
app.post('/api/quality/analyze/:id?', upload.single('image'), (req, res) => {
  const productId = req.params.id || req.body.productId || 'demo';
  
  setTimeout(() => {
    const qualityScore = Math.floor(Math.random() * 20) + 75; // 75-95
    const sentiments = ['positive', 'neutral', 'negative'];
    const sentiment = sentiments[qualityScore > 85 ? 0 : qualityScore > 70 ? 1 : 2];
    
    const newAnalysis = {
      id: String(mockQualityAnalyses.length + 1),
      productId: productId,
      qualityScore: qualityScore,
      quality_score: qualityScore,
      overallScore: qualityScore,
      sentiment: sentiment,
      imageQuality: {
        resolution: 'high',
        clarity: Math.random() * 2 + 8,
        lighting: Math.random() * 2 + 8,
        composition: Math.random() * 2 + 8
      },
      descriptionQuality: {
        completeness: Math.random() * 2 + 8,
        accuracy: Math.random() * 2 + 8,
        seoOptimization: Math.random() * 2 + 7
      },
      issues: qualityScore < 80 ? [
        'Độ phân giải ảnh có thể cải thiện',
        'Ánh sáng chưa đồng đều'
      ] : [],
      recommendations: [
        'Thêm nhiều góc chụp sản phẩm',
        'Sử dụng background trắng để làm nổi bật sản phẩm',
        'Bổ sung thông tin chi tiết về chất liệu',
        'Tối ưu hóa từ khóa SEO'
      ],
      analyzedAt: new Date()
    };
    
    mockQualityAnalyses.push(newAnalysis);
    
    res.json({
      success: true,
      message: 'Phân tích chất lượng thành công (demo mode)',
      data: newAnalysis
    });
  }, 1500);
});

// Get quality report
app.get('/api/quality/report/:id', (req, res) => {
  const analysis = mockQualityAnalyses.find(a => a.id === req.params.id);
  if (!analysis) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy báo cáo'
    });
  }
  res.json({
    success: true,
    data: analysis
  });
});

// Batch analyze (mock)
app.post('/api/quality/batch-analyze', (req, res) => {
  const { productIds } = req.body;
  
  res.json({
    success: true,
    message: `Đang phân tích ${productIds?.length || 0} sản phẩm (demo mode)`,
    data: {
      status: 'processing',
      total: productIds?.length || 0,
      estimatedTime: `${(productIds?.length || 0) * 2} seconds`
    }
  });
});

// Compare products (mock)
app.post('/api/quality/compare', (req, res) => {
  const { productIds } = req.body;
  
  res.json({
    success: true,
    message: 'So sánh sản phẩm thành công (demo mode)',
    data: {
      products: productIds?.map((id, index) => ({
        productId: id,
        overallScore: Math.random() * 2 + 8,
        rank: index + 1
      })) || []
    }
  });
});

// ============================================================
// SERVE DASHBOARD
// ============================================================

app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Product Description Generator - Demo</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <style>
        body { background: #f8f9fa; }
        .hero { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 60px 0; }
        .card { border: none; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 20px; }
        .stat-card { text-align: center; padding: 30px; }
        .stat-number { font-size: 2.5rem; font-weight: bold; color: #667eea; }
        .feature-icon { font-size: 3rem; color: #667eea; margin-bottom: 20px; }
        .demo-badge { background: #ffc107; color: #000; padding: 5px 15px; border-radius: 20px; font-weight: bold; }
    </style>
</head>
<body>
    <!-- Hero Section -->
    <div class="hero">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-md-8">
                    <h1 class="display-4"><i class="fas fa-robot"></i> AI Product Description Generator</h1>
                    <p class="lead">Hệ thống AI tự động tạo mô tả sản phẩm & phân tích chất lượng</p>
                    <span class="demo-badge"><i class="fas fa-flask"></i> DEMO MODE</span>
                </div>
                <div class="col-md-4 text-end">
                    <div class="bg-white text-dark p-3 rounded">
                        <h5>Server Status</h5>
                        <p class="mb-0"><i class="fas fa-circle text-success"></i> Online</p>
                        <small>Demo Mode (No MongoDB)</small>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Statistics -->
    <div class="container mt-5">
        <div class="row">
            <div class="col-md-3">
                <div class="card stat-card">
                    <i class="fas fa-box feature-icon"></i>
                    <div class="stat-number" id="productCount">0</div>
                    <p class="text-muted">Sản phẩm</p>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card">
                    <i class="fas fa-chart-line feature-icon"></i>
                    <div class="stat-number" id="trendCount">0</div>
                    <p class="text-muted">Xu hướng</p>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card">
                    <i class="fas fa-star feature-icon"></i>
                    <div class="stat-number" id="qualityCount">0</div>
                    <p class="text-muted">Phân tích chất lượng</p>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stat-card">
                    <i class="fas fa-check-circle feature-icon"></i>
                    <div class="stat-number">95%</div>
                    <p class="text-muted">Hoàn thành</p>
                </div>
            </div>
        </div>

        <!-- Features -->
        <div class="row mt-4">
            <div class="col-md-6">
                <div class="card p-4">
                    <h4><i class="fas fa-magic text-primary"></i> AI Features</h4>
                    <ul class="list-unstyled mt-3">
                        <li><i class="fas fa-check text-success"></i> Phân tích hình ảnh sản phẩm</li>
                        <li><i class="fas fa-check text-success"></i> Tạo mô tả tự động</li>
                        <li><i class="fas fa-check text-success"></i> Phân tích chất lượng multimodal</li>
                        <li><i class="fas fa-check text-success"></i> Sentiment analysis</li>
                        <li><i class="fas fa-check text-success"></i> SEO optimization</li>
                    </ul>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card p-4">
                    <h4><i class="fas fa-fire text-danger"></i> Trend Crawler</h4>
                    <ul class="list-unstyled mt-3">
                        <li><i class="fas fa-check text-success"></i> TikTok trends</li>
                        <li><i class="fas fa-check text-success"></i> Facebook trends</li>
                        <li><i class="fas fa-check text-success"></i> Keyword extraction</li>
                        <li><i class="fas fa-check text-success"></i> Hashtag analysis</li>
                        <li><i class="fas fa-check text-success"></i> Engagement metrics</li>
                    </ul>
                </div>
            </div>
        </div>

        <!-- API Endpoints -->
        <div class="card p-4 mt-4">
            <h4><i class="fas fa-code text-info"></i> API Endpoints</h4>
            <div class="table-responsive mt-3">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Method</th>
                            <th>Endpoint</th>
                            <th>Description</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><span class="badge bg-success">GET</span></td>
                            <td>/api/health</td>
                            <td>Health check</td>
                            <td><button class="btn btn-sm btn-primary" onclick="testEndpoint('/api/health')">Test</button></td>
                        </tr>
                        <tr>
                            <td><span class="badge bg-success">GET</span></td>
                            <td>/api/products</td>
                            <td>Get all products</td>
                            <td><button class="btn btn-sm btn-primary" onclick="testEndpoint('/api/products')">Test</button></td>
                        </tr>
                        <tr>
                            <td><span class="badge bg-success">GET</span></td>
                            <td>/api/trends</td>
                            <td>Get trends</td>
                            <td><button class="btn btn-sm btn-primary" onclick="testEndpoint('/api/trends')">Test</button></td>
                        </tr>
                        <tr>
                            <td><span class="badge bg-success">GET</span></td>
                            <td>/api/quality/statistics</td>
                            <td>Quality statistics</td>
                            <td><button class="btn btn-sm btn-primary" onclick="testEndpoint('/api/quality/statistics')">Test</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Quick Start -->
        <div class="card p-4 mt-4 mb-5">
            <h4><i class="fas fa-rocket text-warning"></i> Quick Start</h4>
            <div class="mt-3">
                <h6>1. Test API với curl:</h6>
                <pre class="bg-dark text-light p-3 rounded"><code>curl http://localhost:5000/api/health</code></pre>
                
                <h6>2. Hoặc dùng Postman:</h6>
                <p>Import collection từ <code>docs/postman/</code></p>
                
                <h6>3. Để chạy với MongoDB thật:</h6>
                <pre class="bg-dark text-light p-3 rounded"><code># Dùng MongoDB Atlas (FREE)
notepad .env
# Thêm: MONGODB_URI=mongodb+srv://...

# Hoặc cài MongoDB local
npm start</code></pre>
            </div>
        </div>
    </div>

    <!-- Response Modal -->
    <div class="modal fade" id="responseModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">API Response</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <pre id="responseContent" class="bg-dark text-light p-3 rounded" style="max-height: 400px; overflow-y: auto;"></pre>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        // Load statistics
        async function loadStats() {
            try {
                const [products, trends, quality] = await Promise.all([
                    fetch('/api/products').then(r => r.json()),
                    fetch('/api/trends').then(r => r.json()),
                    fetch('/api/quality/statistics').then(r => r.json())
                ]);
                
                document.getElementById('productCount').textContent = products.count || 0;
                document.getElementById('trendCount').textContent = trends.count || 0;
                document.getElementById('qualityCount').textContent = quality.data?.totalAnalyses || 0;
            } catch (error) {
                console.error('Error loading stats:', error);
            }
        }

        // Test endpoint
        async function testEndpoint(endpoint) {
            try {
                const response = await fetch(endpoint);
                const data = await response.json();
                
                document.getElementById('responseContent').textContent = JSON.stringify(data, null, 2);
                new bootstrap.Modal(document.getElementById('responseModal')).show();
            } catch (error) {
                alert('Error: ' + error.message);
            }
        }

        // Load stats on page load
        loadStats();
        
        // Auto refresh every 30 seconds
        setInterval(loadStats, 30000);
    </script>
</body>
</html>
  `);
});

// ============================================================
// ERROR HANDLING
// ============================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint không tồn tại',
    availableEndpoints: [
      'GET /api/health',
      'GET /api/products',
      'GET /api/trends',
      'GET /api/quality/statistics'
    ]
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Lỗi server',
    error: err.message
  });
});

// ============================================================
// START SERVER
// ============================================================

app.listen(PORT, () => {
  console.log('\n============================================================');
  console.log('🚀 AI PRODUCT DESCRIPTION GENERATOR - DEMO MODE');
  console.log('============================================================');
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Mode: DEMO (No MongoDB required)`);
  console.log(`✅ Dashboard: http://localhost:${PORT}`);
  console.log('============================================================\n');
  console.log('📚 Available Endpoints:');
  console.log('  - GET  /                              - Dashboard');
  console.log('  - GET  /api/health                    - Health check');
  console.log('  - GET  /api/products                  - Get products');
  console.log('  - POST /api/products                  - Create product');
  console.log('  - GET  /api/trends                    - Get trends');
  console.log('  - GET  /api/quality/statistics        - Quality stats');
  console.log('  - POST /api/quality/analyze           - Analyze quality');
  console.log('============================================================\n');
  console.log('💡 Tips:');
  console.log('  - Mở trình duyệt: http://localhost:5000');
  console.log('  - Test API: Click nút "Test" trên dashboard');
  console.log('  - Để dùng MongoDB thật: Xem hướng dẫn trong dashboard');
  console.log('============================================================\n');
});