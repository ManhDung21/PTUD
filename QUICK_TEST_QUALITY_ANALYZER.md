# ⚡ Quick Test - Quality Analyzer

## 🎯 Test ngay trong 5 phút!

### Bước 1: Cấu hình API Key (2 phút)

Mở file `.env` và thêm:

```bash
# Chọn 1 trong 2 options:

# Option 1: OpenAI (GPT-4 Vision)
VISION_PROVIDER=gpt
OPENAI_API_KEY=sk-your-key-here

# Option 2: Anthropic (Claude 3)
VISION_PROVIDER=claude
ANTHROPIC_API_KEY=sk-ant-your-key-here

# Sentiment (dùng local miễn phí)
SENTIMENT_PROVIDER=local
```

**Lấy API key:**
- OpenAI: https://platform.openai.com/api-keys
- Anthropic: https://console.anthropic.com/

---

### Bước 2: Start Server (1 phút)

```bash
npm run dev
```

Đợi thấy:
```
Server running on port 5000
MongoDB connected successfully
```

---

### Bước 3: Test với Postman/cURL (2 phút)

#### Test 1: Check service info

```bash
curl http://localhost:5000/api/quality/info
```

**Expected response:**
```json
{
  "success": true,
  "data": {
    "service": "Quality Analyzer",
    "visionProvider": "gpt",
    "visionServiceInfo": {
      "configured": true
    }
  }
}
```

#### Test 2: Create a test product

```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Áo thun cotton test",
    "category": "Áo thun",
    "price": 150000,
    "description": "Áo thun cotton 100%, màu trắng, thiết kế basic",
    "images": [
      {
        "url": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
        "isPrimary": true
      }
    ],
    "reviews": [
      {
        "text": "Áo rất đẹp, chất lượng tốt",
        "rating": 5,
        "author": "Test User"
      }
    ]
  }'
```

**Copy product ID từ response!**

#### Test 3: Analyze quality

```bash
curl -X POST http://localhost:5000/api/quality/analyze/YOUR_PRODUCT_ID \
  -H "Content-Type: application/json" \
  -d '{
    "includeImageAnalysis": true,
    "includeDescriptionComparison": true,
    "includeReviewAnalysis": true
  }'
```

**Đợi 10-20 giây...**

**Expected response:**
```json
{
  "success": true,
  "data": {
    "finalAssessment": {
      "overallScore": 85,
      "qualityGrade": "A (Rất tốt)",
      "trustScore": 90,
      "summary": "Sản phẩm đạt chất lượng tốt..."
    }
  }
}
```

---

### Bước 4: Xem kết quả

```bash
curl http://localhost:5000/api/quality/report/YOUR_PRODUCT_ID
```

---

## 🎉 Thành công!

Nếu bạn thấy response với `overallScore` và `qualityGrade`, **Quality Analyzer đã hoạt động!**

---

## 🧪 Test tự động

Chạy test script:

```bash
node test-quality-analyzer.js
```

Script sẽ tự động:
1. ✅ Check service info
2. ✅ Create test product
3. ✅ Analyze quality
4. ✅ Get report
5. ✅ Compare products
6. ✅ Get statistics
7. ✅ Delete report

---

## 🐛 Troubleshooting

### Lỗi: "Vision service not configured"

**Fix:**
```bash
# Check .env file
cat .env | grep API_KEY

# Đảm bảo có:
OPENAI_API_KEY=sk-...
# hoặc
ANTHROPIC_API_KEY=sk-ant-...
```

### Lỗi: "Rate limit exceeded"

**Fix:**
- Đợi 1 phút
- Hoặc upgrade API plan

### Lỗi: "Product not found"

**Fix:**
- Check product ID đúng chưa
- Tạo product mới

### Lỗi: "Failed to parse analysis"

**Fix:**
- Thử lại request
- Đổi sang provider khác (gpt <-> claude)

---

## 📊 Test với Postman

### Import Collection

1. Mở Postman
2. Import > Raw text
3. Paste:

```json
{
  "info": {
    "name": "Quality Analyzer API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get Service Info",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:5000/api/quality/info",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "quality", "info"]
        }
      }
    },
    {
      "name": "Analyze Product",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"includeImageAnalysis\": true,\n  \"includeDescriptionComparison\": true,\n  \"includeReviewAnalysis\": true\n}"
        },
        "url": {
          "raw": "http://localhost:5000/api/quality/analyze/:productId",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "quality", "analyze", ":productId"],
          "variable": [
            {
              "key": "productId",
              "value": "YOUR_PRODUCT_ID"
            }
          ]
        }
      }
    },
    {
      "name": "Get Quality Report",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:5000/api/quality/report/:productId",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "quality", "report", ":productId"],
          "variable": [
            {
              "key": "productId",
              "value": "YOUR_PRODUCT_ID"
            }
          ]
        }
      }
    }
  ]
}
```

4. Save collection
5. Update `productId` variable
6. Run requests!

---

## 🎯 Next Steps

Sau khi test thành công:

1. **Đọc docs đầy đủ:**
   - `QUALITY_ANALYZER.md` - Full documentation
   - `API.md` - All API endpoints

2. **Tích hợp vào app:**
   - Thêm vào frontend
   - Tự động phân tích khi upload sản phẩm

3. **Tối ưu:**
   - Implement caching
   - Add authentication
   - Monitor costs

---

**Good luck! 🚀**