# 🔍 Quality Analyzer AI - Hướng dẫn sử dụng

## 📋 Tổng quan

**Quality Analyzer AI** là hệ thống phân tích và đánh giá chất lượng sản phẩm toàn diện, sử dụng AI multimodal (GPT-4 Vision hoặc Claude 3) để:

- ✅ Đánh giá chất lượng sản phẩm từ ảnh
- ✅ So sánh ảnh với mô tả (phát hiện gian lận)
- ✅ Phân tích sentiment từ reviews khách hàng
- ✅ Tổng hợp đánh giá cuối cùng với điểm số và grade

---

## 🎯 Use Cases

### 1. Kiểm định chất lượng sản phẩm
**Scenario:** Shop muốn đánh giá chất lượng hàng từ nhà cung cấp

```javascript
POST /api/quality/analyze/:productId
{
  "includeImageAnalysis": true,
  "includeDescriptionComparison": true,
  "includeReviewAnalysis": true
}
```

**Output:**
- Material quality score (0-100)
- Craftmanship score (0-100)
- Color & design score (0-100)
- Overall quality grade (A+, A, B, C, D, F)

### 2. Phát hiện mô tả gian lận
**Scenario:** Kiểm tra xem ảnh có khớp với mô tả không

```javascript
POST /api/quality/analyze/:productId
{
  "includeDescriptionComparison": true
}
```

**Output:**
- Match score (0-100)
- Misleading risk level (none/low/medium/high)
- Discrepancies list
- Trust score

### 3. Phân tích feedback khách hàng
**Scenario:** Hiểu khách hàng nghĩ gì về sản phẩm

```javascript
POST /api/quality/analyze/:productId
{
  "includeReviewAnalysis": true
}
```

**Output:**
- Overall sentiment (positive/neutral/negative)
- Sentiment score (0-100)
- Top issues & praises
- Recommendations

### 4. So sánh chất lượng nhiều sản phẩm
**Scenario:** Chọn sản phẩm tốt nhất để bán

```javascript
POST /api/quality/compare
{
  "productIds": ["id1", "id2", "id3"]
}
```

**Output:**
- Best product
- Worst product
- Average score
- Comparison table

---

## 🚀 Quick Start

### Bước 1: Cấu hình API Keys

Thêm vào `.env`:

```bash
# Chọn provider (gpt hoặc claude)
VISION_PROVIDER=gpt

# OpenAI (GPT-4 Vision)
OPENAI_API_KEY=sk-...
GPT_VISION_MODEL=gpt-4-vision-preview
GPT_MAX_TOKENS=2000

# Hoặc Anthropic (Claude 3)
ANTHROPIC_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-3-opus-20240229
CLAUDE_MAX_TOKENS=2000

# Sentiment analysis provider
SENTIMENT_PROVIDER=local  # local, openai, hoặc anthropic
```

### Bước 2: Tạo sản phẩm với ảnh

```bash
POST /api/products/process
Content-Type: multipart/form-data

{
  "image": <file>,
  "name": "Áo thun cotton",
  "category": "Áo thun",
  "price": 150000,
  "description": "Áo thun cotton 100%, màu trắng, size M"
}
```

### Bước 3: Phân tích chất lượng

```bash
POST /api/quality/analyze/:productId
Content-Type: application/json

{
  "includeImageAnalysis": true,
  "includeDescriptionComparison": true,
  "includeReviewAnalysis": false
}
```

### Bước 4: Xem kết quả

```bash
GET /api/quality/report/:productId
```

---

## 📊 API Endpoints

### 1. Phân tích một sản phẩm

**Endpoint:** `POST /api/quality/analyze/:productId`

**Request Body:**
```json
{
  "includeImageAnalysis": true,
  "includeDescriptionComparison": true,
  "includeReviewAnalysis": true,
  "includeMultiImageAnalysis": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "productId": "...",
    "productName": "Áo thun cotton",
    "analyzedAt": "2024-01-15T10:30:00Z",
    "analyses": {
      "imageQuality": {
        "success": true,
        "data": {
          "materialQuality": {
            "score": 85,
            "analysis": "Chất liệu cotton tốt...",
            "details": {...}
          },
          "craftmanship": {
            "score": 90,
            "analysis": "Đường may chắc chắn..."
          },
          "overallScore": 87
        }
      },
      "descriptionMatch": {
        "success": true,
        "data": {
          "matchScore": 92,
          "isAccurate": true,
          "trustScore": 95,
          "discrepancies": [],
          "misleadingRisk": {
            "level": "none"
          }
        }
      }
    },
    "finalAssessment": {
      "overallScore": 89,
      "qualityGrade": "A (Rất tốt)",
      "trustScore": 95,
      "strengths": ["Chất lượng xuất sắc", "Mô tả chính xác"],
      "weaknesses": [],
      "risks": [],
      "recommendations": ["Duy trì chất lượng hiện tại"],
      "summary": "Sản phẩm đạt chất lượng rất tốt..."
    }
  }
}
```

### 2. Batch phân tích

**Endpoint:** `POST /api/quality/batch-analyze`

**Request Body:**
```json
{
  "productIds": ["id1", "id2", "id3"],
  "concurrency": 3,
  "includeImageAnalysis": true,
  "includeDescriptionComparison": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Analyzed 3/3 products successfully",
  "data": {
    "total": 3,
    "successful": 3,
    "failed": 0,
    "results": [...]
  }
}
```

### 3. Lấy báo cáo

**Endpoint:** `GET /api/quality/report/:productId`

**Response:**
```json
{
  "success": true,
  "data": {
    "productId": "...",
    "productName": "Áo thun cotton",
    "analysis": {
      "lastAnalyzedAt": "2024-01-15T10:30:00Z",
      "overallScore": 89,
      "qualityGrade": "A (Rất tốt)",
      "trustScore": 95,
      "summary": "...",
      "fullReport": {...}
    }
  }
}
```

### 4. So sánh sản phẩm

**Endpoint:** `POST /api/quality/compare`

**Request Body:**
```json
{
  "productIds": ["id1", "id2", "id3"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalProducts": 3,
    "bestProduct": {
      "productId": "id1",
      "productName": "Áo thun A",
      "overallScore": 95
    },
    "worstProduct": {
      "productId": "id3",
      "productName": "Áo thun C",
      "overallScore": 65
    },
    "averageScore": 80,
    "products": [...]
  }
}
```

### 5. Thống kê

**Endpoint:** `GET /api/quality/statistics?category=Áo thun&minScore=70`

**Response:**
```json
{
  "success": true,
  "data": {
    "totalProducts": 50,
    "qualityScores": {
      "average": 82.5,
      "min": 45,
      "max": 98,
      "median": 85
    },
    "gradeDistribution": {
      "A+ (Xuất sắc)": 10,
      "A (Rất tốt)": 20,
      "B (Tốt)": 15,
      "C (Trung bình)": 5
    },
    "topProducts": [...],
    "bottomProducts": [...]
  }
}
```

### 6. Xóa báo cáo

**Endpoint:** `DELETE /api/quality/report/:productId`

### 7. Service info

**Endpoint:** `GET /api/quality/info`

**Response:**
```json
{
  "success": true,
  "data": {
    "service": "Quality Analyzer",
    "visionProvider": "gpt",
    "visionServiceInfo": {
      "service": "GPT-4 Vision",
      "model": "gpt-4-vision-preview",
      "configured": true
    },
    "sentimentServiceInfo": {
      "service": "Sentiment Analysis",
      "provider": "local",
      "configured": true
    }
  }
}
```

---

## 🔧 Configuration

### Vision Providers

#### GPT-4 Vision (OpenAI)
**Ưu điểm:**
- Chất lượng phân tích cao
- Hiểu context tốt
- Hỗ trợ tiếng Việt tốt

**Nhược điểm:**
- Tốn phí (~$0.01-0.03/image)
- Rate limit

**Setup:**
```bash
VISION_PROVIDER=gpt
OPENAI_API_KEY=sk-...
GPT_VISION_MODEL=gpt-4-vision-preview
```

#### Claude 3 (Anthropic)
**Ưu điểm:**
- Chất lượng tương đương GPT-4
- Context window lớn hơn
- Phân tích chi tiết hơn

**Nhược điểm:**
- Tốn phí (~$0.015-0.075/image)
- Cần convert image sang base64

**Setup:**
```bash
VISION_PROVIDER=claude
ANTHROPIC_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-3-opus-20240229
```

**Model options:**
- `claude-3-opus-20240229` - Chất lượng cao nhất, đắt nhất
- `claude-3-sonnet-20240229` - Cân bằng giá/chất lượng
- `claude-3-haiku-20240307` - Nhanh, rẻ nhất

### Sentiment Analysis Providers

#### Local (Rule-based)
**Ưu điểm:**
- Miễn phí
- Nhanh
- Không cần API key

**Nhược điểm:**
- Độ chính xác thấp hơn
- Không hiểu context phức tạp

**Setup:**
```bash
SENTIMENT_PROVIDER=local
```

#### OpenAI
**Setup:**
```bash
SENTIMENT_PROVIDER=openai
OPENAI_API_KEY=sk-...
```

#### Anthropic
**Setup:**
```bash
SENTIMENT_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...
```

---

## 💡 Best Practices

### 1. Tối ưu chi phí

```javascript
// Chỉ phân tích khi cần thiết
{
  "includeImageAnalysis": true,  // Quan trọng nhất
  "includeDescriptionComparison": false,  // Tắt nếu không cần
  "includeReviewAnalysis": false  // Chỉ bật khi có reviews
}
```

### 2. Batch processing

```javascript
// Xử lý nhiều sản phẩm cùng lúc
POST /api/quality/batch-analyze
{
  "productIds": [...],
  "concurrency": 3  // Không quá 5 để tránh rate limit
}
```

### 3. Caching results

```javascript
// Kiểm tra xem đã phân tích chưa
GET /api/quality/report/:productId

// Nếu chưa có hoặc cũ, mới phân tích lại
if (!report || isOld(report.lastAnalyzedAt)) {
  POST /api/quality/analyze/:productId
}
```

### 4. Error handling

```javascript
try {
  const result = await analyzeProduct(productId);
  
  if (!result.success) {
    // Fallback: Sử dụng provider khác
    if (visionProvider === 'gpt') {
      visionProvider = 'claude';
      retry();
    }
  }
} catch (error) {
  if (error.message.includes('rate limit')) {
    // Đợi và retry
    await sleep(60000);
    retry();
  }
}
```

---

## 📈 Scoring System

### Overall Score (0-100)

- **90-100**: A+ (Xuất sắc) - Sản phẩm chất lượng cao
- **80-89**: A (Rất tốt) - Sản phẩm tốt, đáng tin cậy
- **70-79**: B (Tốt) - Sản phẩm ổn, có thể cải thiện
- **60-69**: C (Trung bình) - Cần cải thiện
- **50-59**: D (Yếu) - Nhiều vấn đề
- **0-49**: F (Kém) - Không nên bán

### Trust Score (0-100)

Đánh giá độ tin cậy của mô tả:

- **90-100**: Rất tin cậy - Mô tả chính xác
- **70-89**: Tin cậy - Một vài sai lệch nhỏ
- **50-69**: Cần xem xét - Có sai lệch đáng kể
- **0-49**: Không tin cậy - Mô tả sai lệch nghiêm trọng

### Sentiment Score (0-100)

Từ reviews khách hàng:

- **70-100**: Positive - Khách hàng hài lòng
- **30-69**: Neutral - Ý kiến trái chiều
- **0-29**: Negative - Nhiều phàn nàn

---

## 🎓 Examples

### Example 1: Phân tích sản phẩm mới

```javascript
// 1. Upload sản phẩm
const product = await fetch('/api/products/process', {
  method: 'POST',
  body: formData
});

// 2. Phân tích chất lượng
const analysis = await fetch(`/api/quality/analyze/${product.data._id}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    includeImageAnalysis: true,
    includeDescriptionComparison: true
  })
});

// 3. Hiển thị kết quả
console.log('Quality Grade:', analysis.data.finalAssessment.qualityGrade);
console.log('Overall Score:', analysis.data.finalAssessment.overallScore);
```

### Example 2: Thêm reviews và phân tích lại

```javascript
// 1. Thêm reviews
await fetch(`/api/products/${productId}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    reviews: [
      {
        text: "Sản phẩm rất tốt, chất lượng như mô tả",
        rating: 5,
        author: "Nguyễn Văn A"
      },
      {
        text: "Màu sắc hơi khác ảnh một chút",
        rating: 4,
        author: "Trần Thị B"
      }
    ]
  })
});

// 2. Phân tích lại với reviews
const analysis = await fetch(`/api/quality/analyze/${productId}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    includeReviewAnalysis: true
  })
});

// 3. Xem sentiment
console.log('Sentiment:', analysis.data.analyses.reviewSentiment.data.overallSentiment);
console.log('Top Issues:', analysis.data.analyses.reviewSentiment.data.topIssues);
```

### Example 3: So sánh và chọn sản phẩm tốt nhất

```javascript
// 1. Phân tích batch
await fetch('/api/quality/batch-analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    productIds: ['id1', 'id2', 'id3', 'id4', 'id5'],
    concurrency: 3
  })
});

// 2. So sánh
const comparison = await fetch('/api/quality/compare', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    productIds: ['id1', 'id2', 'id3', 'id4', 'id5']
  })
});

// 3. Chọn sản phẩm tốt nhất
const bestProduct = comparison.data.bestProduct;
console.log('Best product:', bestProduct.productName);
console.log('Score:', bestProduct.overallScore);
```

---

## 🐛 Troubleshooting

### Lỗi: "Vision service not configured"

**Nguyên nhân:** Chưa có API key

**Giải pháp:**
```bash
# Thêm vào .env
OPENAI_API_KEY=sk-...
# hoặc
ANTHROPIC_API_KEY=sk-ant-...
```

### Lỗi: "Rate limit exceeded"

**Nguyên nhân:** Gọi API quá nhiều

**Giải pháp:**
- Giảm `concurrency` trong batch processing
- Đợi 1 phút rồi thử lại
- Upgrade plan API

### Lỗi: "Failed to parse analysis"

**Nguyên nhân:** AI trả về format không đúng

**Giải pháp:**
- Thử lại request
- Đổi sang provider khác
- Kiểm tra prompt template

### Ảnh không được phân tích

**Nguyên nhân:** 
- Ảnh quá lớn
- Format không hỗ trợ
- URL không accessible

**Giải pháp:**
- Resize ảnh < 5MB
- Dùng format: JPG, PNG, WEBP
- Đảm bảo URL public

---

## 📚 Related Documentation

- [API.md](./API.md) - API documentation đầy đủ
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide

---

## 🤝 Support

Nếu gặp vấn đề, hãy:
1. Kiểm tra logs: `npm run dev`
2. Test với Postman
3. Đọc error message
4. Tạo issue trên GitHub

---

**Happy Analyzing! 🔍✨**