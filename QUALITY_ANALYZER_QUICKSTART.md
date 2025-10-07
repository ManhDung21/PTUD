# 🚀 Quality Analyzer - Quick Start Guide

## 📋 Tổng Quan

**Quality Analyzer AI** là hệ thống phân tích chất lượng sản phẩm đa phương thức (multimodal) sử dụng AI để:

✅ Phân tích chất lượng sản phẩm từ hình ảnh  
✅ So sánh hình ảnh với mô tả (phát hiện gian lận)  
✅ Phân tích cảm xúc từ đánh giá khách hàng  
✅ Tạo báo cáo đánh giá tổng hợp với điểm số và xếp hạng  

---

## ⚡ Cài Đặt Nhanh (5 phút)

### Bước 1: Cài đặt dependencies (nếu chưa có)

```bash
npm install
```

### Bước 2: Cấu hình API Keys

Mở file `.env` và thêm API key (chọn 1 trong 2):

**Option 1: Sử dụng OpenAI (GPT-4 Vision)**
```env
OPENAI_API_KEY=sk-your-key-here
VISION_PROVIDER=gpt
SENTIMENT_PROVIDER=local
```

**Option 2: Sử dụng Anthropic (Claude 3)**
```env
ANTHROPIC_API_KEY=sk-ant-your-key-here
VISION_PROVIDER=claude
SENTIMENT_PROVIDER=local
```

> 💡 **Lấy API key ở đâu?**
> - OpenAI: https://platform.openai.com/api-keys
> - Anthropic: https://console.anthropic.com/settings/keys

### Bước 3: Khởi động MongoDB

```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

### Bước 4: Chạy test đơn giản

```bash
node test-quality-simple.js
```

Nếu thấy output như này là thành công:

```
✅ Connected to MongoDB
📦 Creating test product...
✅ Test product created: 67a1b2c3d4e5f6g7h8i9j0k1
🔍 Starting Quality Analysis...
⏳ This may take 10-30 seconds...
✅ Analysis completed in 12.34s

📊 RESULTS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Overall Score: 85/100
📈 Quality Grade: A
🔒 Trust Score: 90/100
...
```

---

## 🎯 Sử Dụng Cơ Bản

### 1. Khởi động server

```bash
npm start
```

Server sẽ chạy tại: `http://localhost:5000`

### 2. Tạo sản phẩm mẫu

```bash
POST http://localhost:5000/api/products
Content-Type: application/json

{
  "name": "Áo Thun Nam Cotton",
  "category": "Thời trang nam",
  "price": 299000,
  "description": "Áo thun nam chất liệu cotton 100% cao cấp",
  "images": [
    {
      "url": "https://example.com/image.jpg",
      "isPrimary": true
    }
  ],
  "reviews": [
    {
      "text": "Áo đẹp, chất vải tốt",
      "rating": 5,
      "author": "Nguyễn Văn A"
    }
  ]
}
```

### 3. Phân tích chất lượng

```bash
POST http://localhost:5000/api/quality/analyze/PRODUCT_ID
Content-Type: application/json

{
  "includeImageAnalysis": true,
  "includeDescriptionComparison": true,
  "includeReviewAnalysis": true
}
```

### 4. Xem báo cáo

```bash
GET http://localhost:5000/api/quality/report/PRODUCT_ID
```

---

## 📊 Kết Quả Phân Tích

### Điểm số (0-100)

- **Overall Score**: Điểm tổng hợp từ tất cả phân tích
- **Trust Score**: Độ tin cậy của mô tả sản phẩm
- **Sentiment Score**: Mức độ hài lòng của khách hàng

### Xếp hạng (A+ → F)

| Grade | Score | Ý nghĩa |
|-------|-------|---------|
| A+ | 90-100 | Xuất sắc |
| A | 80-89 | Tốt |
| B | 70-79 | Khá |
| C | 60-69 | Trung bình |
| D | 50-59 | Yếu |
| F | 0-49 | Kém |

### Báo cáo bao gồm

✅ **Strengths** (Điểm mạnh): Những ưu điểm của sản phẩm  
⚠️ **Weaknesses** (Điểm yếu): Những hạn chế cần cải thiện  
🚨 **Risks** (Rủi ro): Cảnh báo về gian lận hoặc vấn đề nghiêm trọng  
💡 **Recommendations** (Đề xuất): Hành động cụ thể để cải thiện  

---

## 🔧 Cấu Hình Nâng Cao

### Chọn Vision Provider

```env
# GPT-4 Vision (OpenAI)
VISION_PROVIDER=gpt
OPENAI_API_KEY=sk-...

# Claude 3 (Anthropic)
VISION_PROVIDER=claude
ANTHROPIC_API_KEY=sk-ant-...
```

### Chọn Sentiment Provider

```env
# Local (miễn phí, độ chính xác ~70-80%)
SENTIMENT_PROVIDER=local

# OpenAI (trả phí, độ chính xác ~88%)
SENTIMENT_PROVIDER=openai
OPENAI_API_KEY=sk-...

# Anthropic (trả phí, độ chính xác ~90%)
SENTIMENT_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...
```

---

## 💰 Chi Phí Ước Tính

### OpenAI (GPT-4 Vision)

- **Image Analysis**: ~$0.05-0.10 / lần phân tích
- **Text Generation**: ~$0.01-0.02 / lần
- **Total**: ~$0.06-0.12 / sản phẩm

### Anthropic (Claude 3)

| Model | Cost/Analysis | Quality |
|-------|---------------|---------|
| Opus | $0.05-0.10 | Cao nhất |
| Sonnet | $0.02-0.05 | Cân bằng |
| Haiku | $0.001-0.005 | Nhanh, rẻ |

### Tiết kiệm chi phí

✅ Sử dụng **Local Sentiment** (miễn phí)  
✅ **Cache** kết quả phân tích trong DB  
✅ Chỉ phân tích khi cần thiết (sản phẩm mới/cập nhật)  
✅ Sử dụng **Claude Haiku** cho phân tích hàng loạt  

---

## 🧪 Testing

### Test đơn giản

```bash
node test-quality-simple.js
```

### Test đầy đủ

```bash
node test-quality-analyzer.js
```

### Test với Postman

Import collection từ file `QUALITY_ANALYZER.md` (phần Postman Collection)

---

## 📚 Tài Liệu Chi Tiết

- **QUALITY_ANALYZER.md** - API documentation đầy đủ
- **QUALITY_ANALYZER_SUMMARY.md** - Tổng quan implementation
- **QUALITY_ANALYZER_ARCHITECTURE.md** - Kiến trúc hệ thống
- **GET_STARTED.md** - Hướng dẫn từ cơ bản đến nâng cao
- **QUICK_TEST_QUALITY_ANALYZER.md** - Hướng dẫn test nhanh

---

## ❓ Troubleshooting

### Lỗi: "API key not configured"

**Giải pháp**: Thêm API key vào file `.env`

```env
OPENAI_API_KEY=sk-your-key-here
# hoặc
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### Lỗi: "MongoDB connection failed"

**Giải pháp**: Khởi động MongoDB

```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

### Lỗi: "Rate limit exceeded"

**Giải pháp**: Đợi 1 phút hoặc nâng cấp plan API

### Lỗi: "Image analysis failed"

**Giải pháp**: 
- Kiểm tra URL hình ảnh có truy cập được không
- Đảm bảo hình ảnh < 20MB
- Thử đổi vision provider

---

## 🎓 Use Cases

### 1. Shop kiểm tra chất lượng hàng

```javascript
// Phân tích trước khi nhập hàng
const result = await analyzeProduct(productId);
if (result.overallScore < 70) {
  console.log('⚠️ Chất lượng không đạt, không nên nhập');
}
```

### 2. Marketplace phát hiện gian lận

```javascript
// Kiểm tra mô tả có trung thực không
const result = await analyzeProduct(productId);
if (result.trustScore < 60) {
  console.log('🚨 Nguy cơ gian lận cao, cần xem xét');
}
```

### 3. Seller cải thiện sản phẩm

```javascript
// Lấy đề xuất cải thiện
const result = await analyzeProduct(productId);
console.log('💡 Recommendations:', result.recommendations);
```

### 4. Buyer so sánh sản phẩm

```javascript
// So sánh nhiều sản phẩm
const comparison = await compareProducts([id1, id2, id3]);
const best = comparison.sort((a, b) => b.score - a.score)[0];
console.log('🏆 Best product:', best.name);
```

---

## 🚀 Next Steps

1. ✅ **Test hệ thống** với `test-quality-simple.js`
2. ✅ **Tạo sản phẩm mẫu** và phân tích
3. ✅ **Tích hợp vào workflow** hiện tại
4. ✅ **Monitor chi phí API** và optimize
5. ✅ **Thu thập feedback** để cải thiện prompts

---

## 💡 Tips

✨ **Cache results**: Lưu kết quả phân tích để tránh phân tích lại  
✨ **Batch processing**: Phân tích nhiều sản phẩm cùng lúc  
✨ **Selective analysis**: Chỉ bật các tính năng cần thiết  
✨ **Monitor costs**: Theo dõi chi phí API thường xuyên  
✨ **Fine-tune prompts**: Điều chỉnh prompts cho domain cụ thể  

---

## 📞 Support

Nếu gặp vấn đề, kiểm tra:

1. ✅ API keys đã cấu hình đúng chưa
2. ✅ MongoDB đã khởi động chưa
3. ✅ Dependencies đã cài đặt đủ chưa
4. ✅ Logs trong console có lỗi gì không

---

**Chúc bạn sử dụng Quality Analyzer AI thành công! 🎉**