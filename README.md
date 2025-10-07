# 🤖 AI Product Description Generator + Quality Analyzer

Hệ thống AI toàn diện cho e-commerce: Tự động tạo mô tả sản phẩm, phân tích chất lượng, và phát hiện gian lận.

## 🎯 Tính năng chính

### 📝 Product Description Generator
- ✅ **Phân tích hình ảnh sản phẩm** bằng AI Vision Models (BLIP-2, LLaVA)
- ✅ **Sinh mô tả sản phẩm tự động** bằng ngôn ngữ tự nhiên (Tiếng Việt)
- ✅ **Tối ưu SEO** với gợi ý tiêu đề và từ khóa
- ✅ **Phân loại sản phẩm tự động** vào danh mục phù hợp
- ✅ **Bắt trend realtime** từ Facebook và TikTok
- ✅ **Lưu trữ và phân tích** lịch sử mô tả

### 🔍 Quality Analyzer (Multimodal AI)
- ✅ **Phân tích chất lượng từ hình ảnh** (chất liệu, may, màu sắc, thiết kế)
- ✅ **Phát hiện gian lận tự động** (so sánh ảnh với mô tả)
- ✅ **Phân tích sentiment** từ reviews khách hàng (3 providers)
- ✅ **Báo cáo tổng hợp** với điểm số 0-100 và grade (A+ đến F)
- ✅ **So sánh nhiều sản phẩm** để chọn sản phẩm tốt nhất
- ✅ **Batch processing** - Phân tích hàng loạt sản phẩm
- ✅ **Statistics & Analytics** - Thống kê chất lượng theo danh mục

### 🎨 Trend Crawler
- ✅ **TikTok Trends** - Thu thập xu hướng từ TikTok
- ✅ **Facebook Trends** - Thu thập xu hướng từ Facebook
- ✅ **Keyword Analysis** - Phân tích keywords & hashtags trending

## 🏗️ Kiến trúc hệ thống

```
┌─────────────────┐
│   Next.js UI    │
│   (Frontend)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Express API    │
│   (Backend)     │
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌──────────┐
│MongoDB │ │ AI Models│
│        │ │ (GPU)    │
└────────┘ └──────────┘
```

## 🚀 Quick Start (10 phút)

### Yêu cầu hệ thống
- Node.js >= 18.x
- MongoDB >= 6.x
- API Key: OpenAI hoặc Anthropic (cho Quality Analyzer)

### Bước 1: Xem Demo (không cần setup)

```bash
node demo-quality-analyzer.js
```

Xem hệ thống hoạt động với mock data, không cần API key!

### Bước 2: Cài đặt dependencies

```bash
npm install
```

### Bước 3: Cấu hình môi trường

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

Chỉnh sửa file `.env`:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/product-description-ai

# AI Services (chọn 1 trong 2)
OPENAI_API_KEY=sk-your-openai-key-here
# HOẶC
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here

# Quality Analyzer Config
VISION_PROVIDER=gpt          # hoặc 'claude'
SENTIMENT_PROVIDER=local     # hoặc 'openai', 'anthropic'

# Optional: Hugging Face (cho Description Generator)
HUGGINGFACE_API_KEY=your-hf-key-here
```

### Bước 4: Test hệ thống

```bash
# Test với API thật
node test-quality-simple.js
```

### Bước 5: Khởi động server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server sẽ chạy tại: `http://localhost:5000`

### Bước 6: Test API

```bash
# Health check
curl http://localhost:5000/api/health

# Get statistics
curl http://localhost:5000/api/quality/statistics
```

---

## 📚 Documentation

**Bắt đầu từ đây:**
- 📄 **`BAT_DAU_TU_DAY.md`** - Hướng dẫn tiếng Việt đầy đủ
- 📄 **`START_HERE.md`** - English getting started guide
- 📄 **`TODO.md`** - Task checklist

**Chi tiết:**
- 📄 **`QUALITY_ANALYZER.md`** - API documentation (7 endpoints)
- 📄 **`QUALITY_ANALYZER_QUICKSTART.md`** - 5-minute quick start
- 📄 **`ACTION_PLAN.md`** - Detailed action plan
- 📄 **`ROADMAP_HOAN_THIEN.md`** - Complete roadmap

**Technical:**
- 📄 **`QUALITY_ANALYZER_ARCHITECTURE.md`** - System architecture
- 📄 **`IMPLEMENTATION_SUMMARY.md`** - Implementation details
- 📄 **`DEPLOYMENT.md`** - Deployment guide

**Xem tất cả:** `QUALITY_ANALYZER_INDEX.md`

## 📖 API Documentation

### Quality Analyzer API (7 endpoints)

#### 1. Analyze Product Quality
```http
POST /api/quality/analyze/:productId
```

Phân tích chất lượng sản phẩm từ hình ảnh và reviews.

**Response:**
```json
{
  "success": true,
  "data": {
    "imageQuality": {
      "overallScore": 85,
      "materialQuality": 90,
      "craftsmanship": 85,
      "colorDesign": 80
    },
    "fraudDetection": {
      "trustScore": 92,
      "misleadingRisk": "LOW"
    },
    "sentimentAnalysis": {
      "overallSentiment": "POSITIVE",
      "positivePercentage": 85
    },
    "finalAssessment": {
      "overallScore": 87,
      "qualityGrade": "A",
      "recommendations": [...]
    }
  }
}
```

#### 2. Get Quality Report
```http
GET /api/quality/report/:productId
```

Lấy báo cáo chất lượng đã phân tích.

#### 3. Batch Analysis
```http
POST /api/quality/batch-analyze
Body: { "productIds": ["id1", "id2", "id3"] }
```

Phân tích hàng loạt sản phẩm.

#### 4. Compare Products
```http
POST /api/quality/compare
Body: { "productIds": ["id1", "id2"] }
```

So sánh chất lượng nhiều sản phẩm.

#### 5. Get Statistics
```http
GET /api/quality/statistics
```

Thống kê chất lượng tổng thể.

**Response:**
```json
{
  "totalAnalyzed": 150,
  "averageScore": 75.5,
  "highQualityCount": 45,
  "lowQualityCount": 12,
  "scoreDistribution": [...]
}
```

#### 6. Delete Report
```http
DELETE /api/quality/report/:productId
```

Xóa báo cáo phân tích.

#### 7. System Info
```http
GET /api/quality/info
```

Thông tin cấu hình hệ thống.

---

### Product API

#### Create Product
```http
POST /api/products
Content-Type: application/json

{
  "name": "Áo Thun Nam Basic",
  "category": "Fashion",
  "brand": "Local Brand",
  "price": 299000,
  "description": "Áo thun cotton cao cấp",
  "images": [
    {
      "url": "https://example.com/image.jpg",
      "isPrimary": true
    }
  ],
  "reviews": [
    {
      "text": "Sản phẩm tốt, chất lượng",
      "rating": 5
    }
  ]
}
```

#### Get Products
```http
GET /api/products
```

#### Get Product by ID
```http
GET /api/products/:id
```

---

### Trend Crawler API

#### Crawl TikTok Trends
```http
POST /api/trends/tiktok
Body: { "category": "fashion" }
```

#### Crawl Facebook Trends
```http
POST /api/trends/facebook
Body: { "category": "fashion" }
```

#### Get Trends
```http
GET /api/trends
```

**Xem API documentation đầy đủ:** `QUALITY_ANALYZER.md`

## 🧠 AI Models & Providers

### Quality Analyzer (Vision + Sentiment)

**Vision Providers:**
- **GPT-4 Vision** (OpenAI)
  - Accuracy: ⭐⭐⭐⭐⭐ (95%+)
  - Cost: $0.06-0.12 per analysis
  - Speed: Fast (2-4s)
  - Best for: High-accuracy analysis

- **Claude 3 Opus** (Anthropic)
  - Accuracy: ⭐⭐⭐⭐⭐ (95%+)
  - Cost: $0.05-0.10 per analysis
  - Speed: Fast (2-4s)
  - Best for: Detailed analysis

- **Claude 3 Haiku** (Anthropic)
  - Accuracy: ⭐⭐⭐⭐ (85%+)
  - Cost: $0.001-0.005 per analysis
  - Speed: Very fast (1-2s)
  - Best for: High-volume, cost-effective

**Sentiment Providers:**
- **Local (Rule-based)** - FREE, 70-80% accuracy
- **OpenAI GPT-4** - High accuracy, paid
- **Anthropic Claude** - High accuracy, paid

### Product Description Generator

**Vision Models:**
- **BLIP-2** (Salesforce/blip2-opt-2.7b): Nhẹ, nhanh, phù hợp GPU yếu
- **LLaVA 1.5** (llava-hf/llava-1.5-7b-hf): Chính xác hơn, cần GPU mạnh

**Text Generation:**
- **Qwen2-7B**: Hỗ trợ tiếng Việt tốt, đa ngôn ngữ
- **Mistral-7B**: Nhanh, chất lượng cao cho tiếng Anh

---

## 💰 Cost Estimation

### Quality Analyzer

| Scale | Products/Month | Provider | Cost/Month |
|-------|---------------|----------|------------|
| Small | 100 | Claude Haiku + Local | $0.10-0.50 |
| Small | 100 | GPT-4 + Local | $6-12 |
| Medium | 1,000 | Claude Haiku + Local | $1-5 |
| Medium | 1,000 | GPT-4 + Local (cached) | $20-50 |
| Large | 10,000 | Claude Haiku + Local | $10-50 |
| Large | 10,000 | GPT-4 + Local (cached) | $200-500 |

**Cost Optimization Tips:**
- ✅ Use Local Sentiment (FREE)
- ✅ Implement caching (reduce 70-80%)
- ✅ Use Claude 3 Haiku for bulk analysis
- ✅ Use GPT-4/Opus only for critical products
- ✅ Batch processing to reduce overhead

## 📁 Cấu trúc thư mục

```
├── server.js                 # Entry point
├── config/                   # Configuration files
│   ├── database.js
│   └── ai-models.js
├── controllers/              # Request handlers
│   ├── imageController.js
│   ├── descriptionController.js
│   └── trendController.js
├── services/                 # Business logic
│   ├── aiService.js
│   ├── visionService.js
│   ├── textGenerationService.js
│   └── trendCrawlerService.js
├── models/                   # Database models
│   ├── Product.js
│   ├── Description.js
│   └── Trend.js
├── routes/                   # API routes
│   └── api.js
├── middleware/               # Express middleware
│   ├── upload.js
│   └── errorHandler.js
├── utils/                    # Utility functions
│   ├── imageProcessor.js
│   └── promptBuilder.js
└── frontend/                 # Next.js frontend
    └── (Next.js structure)
```

## 🔧 Troubleshooting

### Lỗi kết nối AI Model
- Kiểm tra `HUGGINGFACE_API_KEY` hoặc `AI_MODEL_ENDPOINT`
- Đảm bảo GPU server đang chạy
- Thử sử dụng model nhẹ hơn nếu GPU yếu

### Lỗi crawl trend
- Kiểm tra thông tin đăng nhập Facebook/TikTok
- Có thể cần xử lý CAPTCHA thủ công
- Sử dụng proxy nếu bị rate limit

## 📝 License

MIT License

## 👥 Đối tượng sử dụng

- Các cửa hàng thời trang nhỏ
- Shop cá nhân bán hàng online
- Người kinh doanh mới bắt đầu
- Người bán hàng không có team marketing

## 🤝 Đóng góp

Mọi đóng góp đều được chào đón! Vui lòng tạo issue hoặc pull request.