# 🚀 Hướng dẫn Setup và Chạy Dự án

## 📋 Yêu cầu hệ thống

### Phần mềm cần thiết:
- **Node.js** >= 18.x ([Download](https://nodejs.org/))
- **MongoDB** >= 6.x ([Download](https://www.mongodb.com/try/download/community))
- **Git** (optional)

### Tài khoản cần có:
- **Hugging Face Account** (miễn phí) - [Đăng ký tại đây](https://huggingface.co/join)
- **Facebook Account** (optional - cho crawl trends)
- **TikTok Account** (optional - cho crawl trends)

### GPU (Optional nhưng khuyến nghị):
- Nếu self-host AI models: NVIDIA GPU với ít nhất 8GB VRAM
- Nếu dùng Hugging Face API: Không cần GPU

---

## 📦 Bước 1: Cài đặt Dependencies

```bash
# Di chuyển vào thư mục dự án
cd C:\Users\vinht\PTUD

# Cài đặt các packages
npm install
```

**Lưu ý:** Quá trình cài đặt có thể mất 5-10 phút tùy vào tốc độ mạng.

---

## ⚙️ Bước 2: Cấu hình Environment Variables

### 2.1. Tạo file .env

```bash
# Copy file .env.example thành .env
copy .env.example .env
```

### 2.2. Lấy Hugging Face API Key

1. Truy cập: https://huggingface.co/settings/tokens
2. Click "New token"
3. Đặt tên: `product-description-ai`
4. Chọn role: `read`
5. Click "Generate"
6. Copy token

### 2.3. Chỉnh sửa file .env

Mở file `.env` và điền thông tin:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/product-description-ai

# Hugging Face API
HUGGINGFACE_API_KEY=hf_xxxxxxxxxxxxxxxxxxxxxxxxxx

# Vision Model (chọn 1 trong 2)
VISION_MODEL=Salesforce/blip2-opt-2.7b
# VISION_MODEL=llava-hf/llava-1.5-7b-hf

# Text Generation Model (chọn 1)
TEXT_MODEL=Qwen/Qwen2-7B-Instruct
# TEXT_MODEL=mistralai/Mistral-7B-Instruct-v0.2

# Trend Crawler (optional)
FACEBOOK_EMAIL=your_email@example.com
FACEBOOK_PASSWORD=your_password
TIKTOK_USERNAME=your_username
TIKTOK_PASSWORD=your_password

# Rate Limiting
MAX_REQUESTS_PER_MINUTE=10

# File Upload
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/webp
```

---

## 🗄️ Bước 3: Khởi động MongoDB

### Windows:

**Option 1: MongoDB Service (Recommended)**
```bash
# Khởi động MongoDB service
net start MongoDB
```

**Option 2: Manual Start**
```bash
# Tạo thư mục data nếu chưa có
mkdir C:\data\db

# Khởi động MongoDB
mongod --dbpath C:\data\db
```

### Kiểm tra MongoDB đang chạy:
```bash
# Mở terminal mới và chạy
mongosh

# Nếu kết nối thành công, bạn sẽ thấy MongoDB shell
```

---

## 🚀 Bước 4: Khởi động Server

### Development Mode (với auto-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

Nếu thành công, bạn sẽ thấy:

```
============================================================
🚀 AI PRODUCT DESCRIPTION GENERATOR
============================================================
✅ Server running on port 5000
✅ Environment: development
✅ API URL: http://localhost:5000
✅ MongoDB Connected: localhost
============================================================
```

---

## 🧪 Bước 5: Test API

### 5.1. Health Check

```bash
# Mở browser hoặc dùng curl
curl http://localhost:5000/api/health
```

Response:
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.456
}
```

### 5.2. Test với Postman

**Download Postman:** https://www.postman.com/downloads/

#### Test 1: Analyze Image

1. Method: `POST`
2. URL: `http://localhost:5000/api/products/analyze-image`
3. Body: `form-data`
   - Key: `image` (type: File)
   - Value: Chọn 1 ảnh sản phẩm

#### Test 2: Generate Description

1. Method: `POST`
2. URL: `http://localhost:5000/api/products/generate-description`
3. Body: `raw` (JSON)
```json
{
  "productName": "Áo thun nam basic",
  "category": "Áo thun",
  "brand": "Local Brand",
  "price": 199000,
  "attributes": {
    "color": ["Đen", "Trắng"],
    "size": ["M", "L", "XL"],
    "material": "Cotton"
  },
  "trendKeywords": ["streetwear", "minimalist"]
}
```

#### Test 3: Full Process (Image + Description)

1. Method: `POST`
2. URL: `http://localhost:5000/api/products/process`
3. Body: `form-data`
   - `image`: File
   - `productName`: "Áo thun nam basic"
   - `category`: "Áo thun"
   - `price`: 199000
   - `color`: "Đen,Trắng"
   - `size`: "M,L,XL"

---

## 🔧 Troubleshooting

### Lỗi: "Cannot connect to MongoDB"

**Giải pháp:**
```bash
# Kiểm tra MongoDB đang chạy
net start MongoDB

# Hoặc kiểm tra connection string trong .env
MONGODB_URI=mongodb://localhost:27017/product-description-ai
```

### Lỗi: "Hugging Face API error 503"

**Nguyên nhân:** Model đang loading (cold start)

**Giải pháp:** Đợi 10-20 giây và thử lại. Lần đầu tiên gọi API sẽ lâu hơn.

### Lỗi: "Model loading timeout"

**Giải pháp:** Thử đổi sang model nhẹ hơn:
```env
VISION_MODEL=Salesforce/blip2-opt-2.7b
TEXT_MODEL=Qwen/Qwen2-7B-Instruct
```

### Lỗi: "Rate limit exceeded"

**Giải pháp:** Hugging Face free tier có giới hạn. Đợi vài phút hoặc:
- Upgrade Hugging Face account
- Self-host models trên GPU server

### Lỗi: "File upload failed"

**Kiểm tra:**
- File size < 10MB
- File type: JPG, PNG, WEBP
- Thư mục `uploads/` có quyền write

---

## 🎯 Next Steps

### 1. Test Trend Crawling

```bash
# Crawl TikTok trends
curl -X POST http://localhost:5000/api/trends/crawl/tiktok \
  -H "Content-Type: application/json" \
  -d '{"category": "fashion"}'

# Xem trends
curl http://localhost:5000/api/trends?platform=TikTok
```

### 2. Setup Frontend (Next.js)

```bash
# Sẽ được hướng dẫn trong phần tiếp theo
```

### 3. Deploy to Production

- **Backend:** Heroku, Railway, DigitalOcean
- **Database:** MongoDB Atlas (free tier)
- **GPU Server:** RunPod, Vast.ai, Google Colab

---

## 📚 Tài liệu tham khảo

- [API Documentation](./API.md)
- [Architecture](./ARCHITECTURE.md)
- [Deployment Guide](./DEPLOYMENT.md)

---

## 💡 Tips

1. **Tối ưu performance:**
   - Sử dụng model nhẹ cho development
   - Cache kết quả phân tích ảnh
   - Implement queue system cho batch processing

2. **Cải thiện chất lượng:**
   - Fine-tune prompts theo nhu cầu
   - Collect user feedback
   - A/B testing các models khác nhau

3. **Bảo mật:**
   - Không commit file `.env`
   - Implement authentication cho production
   - Rate limiting cho API endpoints

---

## 🆘 Cần hỗ trợ?

- **Issues:** Tạo issue trên GitHub
- **Email:** support@example.com
- **Documentation:** Xem README.md

---

**Chúc bạn thành công! 🎉**