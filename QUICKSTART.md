# ⚡ Quick Start Guide

Hướng dẫn nhanh để chạy dự án trong 5 phút!

---

## 🎯 Mục tiêu

Sau khi hoàn thành guide này, bạn sẽ có:
- ✅ Backend API đang chạy
- ✅ MongoDB đã kết nối
- ✅ AI models sẵn sàng xử lý
- ✅ Test API thành công

---

## 📋 Yêu cầu

- Node.js 18+ đã cài đặt
- MongoDB đang chạy
- 5-10 phút thời gian

---

## 🚀 5 Bước Nhanh

### 1️⃣ Cài đặt Dependencies (2 phút)

```bash
cd C:\Users\vinht\PTUD
npm install
```

### 2️⃣ Lấy Hugging Face API Key (1 phút)

1. Truy cập: https://huggingface.co/settings/tokens
2. Click "New token" → Đặt tên → Role: "read" → Generate
3. Copy token

### 3️⃣ Cấu hình .env (1 phút)

Mở file `.env` và paste API key:

```env
HUGGINGFACE_API_KEY=hf_xxxxxxxxxxxxxxxxxx
```

Các config khác đã có sẵn giá trị mặc định.

### 4️⃣ Khởi động MongoDB (30 giây)

**Windows:**
```bash
net start MongoDB
```

**Hoặc:**
```bash
mongod --dbpath C:\data\db
```

### 5️⃣ Chạy Server (30 giây)

```bash
npm run dev
```

Thấy message này = thành công:
```
✅ Server running on port 5000
✅ MongoDB Connected
```

---

## 🧪 Test Nhanh

### Test 1: Health Check

Mở browser: http://localhost:5000/api/health

Hoặc:
```bash
curl http://localhost:5000/api/health
```

### Test 2: Generate Description

```bash
curl -X POST http://localhost:5000/api/products/generate-description \
  -H "Content-Type: application/json" \
  -d "{\"productName\":\"Áo thun nam\",\"category\":\"Áo thun\",\"price\":199000}"
```

**Lưu ý:** Lần đầu gọi AI sẽ mất 10-20 giây (model loading).

---

## 🎉 Xong rồi!

Bây giờ bạn có thể:

1. **Test với Postman:**
   - Import collection từ `examples/`
   - Test các endpoints

2. **Đọc API docs:**
   - Xem `API.md` để biết tất cả endpoints

3. **Upload ảnh test:**
   - Dùng Postman hoặc frontend
   - POST `/api/products/process`

4. **Crawl trends:**
   - POST `/api/trends/crawl/tiktok`
   - Đợi vài phút rồi GET `/api/trends`

---

## ❓ Gặp vấn đề?

### MongoDB không kết nối được

```bash
# Kiểm tra MongoDB đang chạy
mongosh

# Nếu lỗi, start lại
net start MongoDB
```

### AI API lỗi 503

**Bình thường!** Model đang loading lần đầu. Đợi 10-20s và thử lại.

### Port 5000 đã được sử dụng

Đổi port trong `.env`:
```env
PORT=3000
```

---

## 📚 Tiếp theo

- **Setup đầy đủ:** Đọc `SETUP.md`
- **API chi tiết:** Đọc `API.md`
- **Deploy:** Đọc `DEPLOYMENT.md`
- **Architecture:** Đọc `README.md`

---

**Happy coding! 🚀**