# 📖 API Documentation

## Base URL
```
http://localhost:5000/api
```

---

## 🔐 Authentication
Hiện tại API không yêu cầu authentication. Trong production nên implement JWT hoặc API Key.

---

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "details": ["Optional error details"]
}
```

---

## 🛍️ Product Endpoints

### 1. Process Product (Full AI Pipeline)

Xử lý toàn bộ: upload ảnh → phân tích → sinh mô tả → lưu database

**Endpoint:** `POST /api/products/process`

**Content-Type:** `multipart/form-data`

**Request Body:**
```
image: File (required) - Ảnh sản phẩm
productName: String (required) - Tên sản phẩm
category: String (optional) - Danh mục
brand: String (optional) - Thương hiệu
price: Number (optional) - Giá
color: String (optional) - Màu sắc (phân cách bằng dấu phẩy)
size: String (optional) - Size (phân cách bằng dấu phẩy)
material: String (optional) - Chất liệu
style: String (optional) - Phong cách
pattern: String (optional) - Họa tiết
trendKeywords: String (optional) - Từ khóa trend (phân cách bằng dấu phẩy)
```

**Example (cURL):**
```bash
curl -X POST http://localhost:5000/api/products/process \
  -F "image=@/path/to/image.jpg" \
  -F "productName=Áo thun nam basic" \
  -F "category=Áo thun" \
  -F "brand=Local Brand" \
  -F "price=199000" \
  -F "color=Đen,Trắng" \
  -F "size=M,L,XL" \
  -F "material=Cotton" \
  -F "trendKeywords=streetwear,minimalist"
```

**Response:**
```json
{
  "success": true,
  "message": "Xử lý sản phẩm thành công",
  "data": {
    "product": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "Áo thun nam basic",
      "category": "Áo thun",
      "price": 199000,
      "attributes": {
        "color": ["Đen", "Trắng"],
        "size": ["M", "L", "XL"],
        "material": "Cotton"
      },
      "images": [...],
      "aiAnalysis": {...}
    },
    "description": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "title": "Áo Thun Nam Basic Cotton - Phong Cách Streetwear Minimalist",
      "shortDescription": "...",
      "fullDescription": "...",
      "seoKeywords": ["áo thun nam", "cotton", "streetwear"],
      "quality": {
        "score": 85,
        "readability": 15,
        "seoScore": 20
      }
    },
    "imageAnalysis": {
      "rawDescription": "...",
      "category": "Áo thun",
      "attributes": {...},
      "confidence": 0.85
    }
  }
}
```

---

### 2. Analyze Image Only

Chỉ phân tích ảnh, không sinh mô tả

**Endpoint:** `POST /api/products/analyze-image`

**Content-Type:** `multipart/form-data`

**Request Body:**
```
image: File (required)
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/products/analyze-image \
  -F "image=@/path/to/image.jpg"
```

**Response:**
```json
{
  "success": true,
  "message": "Phân tích ảnh thành công",
  "data": {
    "rawDescription": "Áo thun màu đen, kiểu dáng basic, cổ tròn...",
    "category": "Áo thun",
    "attributes": {
      "colors": ["Đen"],
      "materials": ["cotton"],
      "styles": ["basic"],
      "patterns": ["trơn"]
    },
    "confidence": 0.85,
    "language": "vi"
  }
}
```

---

### 3. Generate Description Only

Chỉ sinh mô tả, không cần ảnh

**Endpoint:** `POST /api/products/generate-description`

**Content-Type:** `application/json`

**Request Body:**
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
  "imageAnalysis": "Optional: kết quả phân tích ảnh",
  "trendKeywords": ["streetwear", "minimalist"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Tạo mô tả thành công",
  "data": {
    "title": "Áo Thun Nam Basic Cotton - Phong Cách Streetwear",
    "shortDescription": "Áo thun nam basic từ cotton 100%...",
    "fullDescription": "Áo thun nam basic là item không thể thiếu...",
    "seoKeywords": ["áo thun nam", "cotton", "basic"],
    "suggestedCategory": "Thời trang nam > Áo > Áo thun",
    "quality": {
      "score": 85,
      "readability": 15,
      "seoScore": 20,
      "uniqueness": 85
    },
    "generationParams": {
      "model": "Qwen/Qwen2-7B-Instruct",
      "temperature": 0.8,
      "maxLength": 1000,
      "language": "vi"
    }
  }
}
```

---

### 4. Get All Products

**Endpoint:** `GET /api/products`

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 10)
- `category` (string, optional)
- `status` (string, optional: draft|active|inactive)
- `sortBy` (string, default: createdAt)
- `order` (string, default: desc)

**Example:**
```bash
curl "http://localhost:5000/api/products?page=1&limit=10&category=Áo thun"
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 50,
    "page": 1,
    "pages": 5
  }
}
```

---

### 5. Get Single Product

**Endpoint:** `GET /api/products/:id`

**Example:**
```bash
curl http://localhost:5000/api/products/65a1b2c3d4e5f6g7h8i9j0k1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "product": {...},
    "descriptions": [...]
  }
}
```

---

### 6. Update Product

**Endpoint:** `PUT /api/products/:id`

**Content-Type:** `application/json`

**Request Body:** (Các field muốn update)
```json
{
  "name": "Áo thun nam basic updated",
  "price": 249000,
  "status": "active"
}
```

---

### 7. Delete Product

**Endpoint:** `DELETE /api/products/:id`

**Response:**
```json
{
  "success": true,
  "message": "Đã xóa sản phẩm"
}
```

---

### 8. Regenerate Description

Tạo lại mô tả cho sản phẩm đã có

**Endpoint:** `POST /api/products/:id/regenerate`

**Request Body:**
```json
{
  "trendKeywords": ["new", "trend", "keywords"]
}
```

---

### 9. Get Statistics

**Endpoint:** `GET /api/products/stats`

**Query Parameters:**
- `startDate` (ISO date string)
- `endDate` (ISO date string)

**Example:**
```bash
curl "http://localhost:5000/api/products/stats?startDate=2024-01-01&endDate=2024-01-31"
```

---

## 📈 Trend Endpoints

### 1. Crawl TikTok Trends

**Endpoint:** `POST /api/trends/crawl/tiktok`

**Request Body:**
```json
{
  "category": "fashion"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Đã bắt đầu crawl trends từ TikTok",
  "note": "Kết quả sẽ có sẵn sau vài phút"
}
```

---

### 2. Crawl Facebook Trends

**Endpoint:** `POST /api/trends/crawl/facebook`

**Request Body:**
```json
{
  "category": "fashion"
}
```

---

### 3. Get Active Trends

**Endpoint:** `GET /api/trends`

**Query Parameters:**
- `platform` (string, optional: TikTok|Facebook)
- `category` (string, default: fashion)
- `limit` (number, default: 10)

**Example:**
```bash
curl "http://localhost:5000/api/trends?platform=TikTok&category=fashion&limit=5"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "platform": "TikTok",
      "category": "fashion",
      "keywords": [
        {
          "keyword": "streetwear",
          "frequency": 150,
          "score": 1500
        }
      ],
      "hashtags": [
        {
          "tag": "#streetstyle",
          "count": 200,
          "engagement": 1000
        }
      ],
      "metrics": {
        "trendingScore": 85.5
      },
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

---

### 4. Get Top Keywords

**Endpoint:** `GET /api/trends/keywords`

**Query Parameters:**
- `platform` (string, required)
- `category` (string, default: fashion)
- `limit` (number, default: 20)

**Example:**
```bash
curl "http://localhost:5000/api/trends/keywords?platform=TikTok&limit=10"
```

---

### 5. Get Top Hashtags

**Endpoint:** `GET /api/trends/hashtags`

**Query Parameters:**
- `platform` (string, optional)
- `category` (string, default: fashion)
- `limit` (number, default: 20)

---

### 6. Get Trend Statistics

**Endpoint:** `GET /api/trends/stats`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": {
        "platform": "TikTok",
        "category": "fashion"
      },
      "count": 5,
      "avgTrendingScore": 78.5,
      "totalKeywords": 250,
      "totalHashtags": 150
    }
  ]
}
```

---

### 7. Cleanup Expired Trends

**Endpoint:** `POST /api/trends/cleanup`

---

### 8. Start Scheduled Crawling

**Endpoint:** `POST /api/trends/schedule/start`

**Request Body:**
```json
{
  "intervalHours": 24
}
```

---

### 9. Stop Scheduled Crawling

**Endpoint:** `POST /api/trends/schedule/stop`

---

## ⚡ Rate Limiting

- **Default:** 10 requests/minute
- **Image processing:** 5 requests/minute
- **Trend crawling:** 2 requests/5 minutes

**Response khi vượt limit:**
```json
{
  "success": false,
  "error": "Too many requests, please try again later",
  "retryAfter": 45
}
```

---

## 🔍 Error Codes

| Code | Meaning |
|------|---------|
| 400 | Bad Request - Invalid input |
| 404 | Not Found - Resource không tồn tại |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Lỗi server |
| 503 | Service Unavailable - AI model đang loading |

---

## 💡 Best Practices

1. **Upload ảnh:**
   - Format: JPG, PNG, WEBP
   - Size: < 10MB
   - Resolution: 200x200 đến 5000x5000px

2. **Rate limiting:**
   - Implement retry logic với exponential backoff
   - Cache kết quả khi có thể

3. **Error handling:**
   - Luôn check `success` field
   - Handle 503 errors (model loading) bằng retry

4. **Performance:**
   - Batch processing cho nhiều sản phẩm
   - Sử dụng webhooks thay vì polling

---

## 📝 Examples

Xem thêm examples trong thư mục `/examples`:
- `example-curl.sh` - cURL examples
- `example-postman.json` - Postman collection
- `example-javascript.js` - JavaScript/Node.js
- `example-python.py` - Python

---

**Happy coding! 🚀**