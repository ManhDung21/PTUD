# 📊 Thêm Dữ Liệu Sản Phẩm

Hướng dẫn thêm dữ liệu mẫu để tạo ra nhiều mô tả sản phẩm hơn cho hệ thống AI.

## 📁 Files Đã Tạo

### 1. `sample-products.json`
- Chứa 31 sản phẩm mẫu đa dạng
- Các danh mục: Áo thun, Áo sơ mi, Áo khoác, Quần jean, Quần short, Váy, Đầm, Giày thể thao, Giày da, Giày cao gót, Túi xách, Ví, Mũ, Khăn, Thắt lưng, Dép, Sandal, Đồng hồ
- Mỗi sản phẩm có đầy đủ thông tin: tên, danh mục, thương hiệu, giá, thuộc tính (màu sắc, kích cỡ, chất liệu, kiểu dáng, mẫu, mùa)

### 2. `generate-descriptions-from-samples.js`
- Script tự động tạo mô tả cho tất cả sản phẩm mẫu
- Gửi request đến API để generate descriptions
- Lưu kết quả vào file JSON
- Hiển thị tiến trình và thống kê

### 3. `generate-descriptions-direct.js` ⭐ (Khuyên dùng)
- Script tạo mô tả trực tiếp từ AI service (không cần API server)
- Sử dụng mock generator nếu không có API key
- Tự động load toàn bộ 31 sản phẩm từ `sample-products.json`
- Rate limiting và error handling tốt
- **Ưu điểm:** Không cần MongoDB, hoạt động ngay lập tức

### 4. `seed-products.js`
- Script để seed dữ liệu vào MongoDB database
- Tạo các document Product trong database
- Cần MongoDB đang chạy để sử dụng

## 🚀 Cách Sử Dung

### Phương Pháp 1: Generate Mô Tả Trực Tiếp ⭐ (Khuyên dùng - Không cần setup gì)

1. **Chạy script trực tiếp:**
   ```bash
   node generate-descriptions-direct.js
   ```

2. **Kết quả:**
   - Mô tả sẽ được tạo tự động cho tất cả 31 sản phẩm
   - Sử dụng mock generator (hoạt động ngay lập tức)
   - Kết quả lưu trong folder `generated-descriptions/`
   - 100% success rate, không cần API key

### Phương Pháp 2: Generate Mô Tả Từ File JSON (Cần API Server)

1. **Khởi động server:**
   ```bash
   npm start
   ```

2. **Chạy script generate descriptions:**
   ```bash
   node generate-descriptions-from-samples.js
   ```

3. **Kết quả:**
   - Mô tả sẽ được tạo tự động cho tất cả 31 sản phẩm
   - Kết quả lưu trong folder `generated-descriptions/`
   - Hiển thị thống kê thành công/thất bại

### Phương Pháp 3: Seed Vào Database (Cần MongoDB)

1. **Cài đặt và khởi động MongoDB:**
   - Local: Cài MongoDB Community Edition
   - Cloud: Sử dụng MongoDB Atlas (khuyên dùng)

2. **Cấu hình kết nối:**
   - Chỉnh sửa file `.env`
   - Uncomment và điền `MONGODB_URI`

3. **Chạy seed script:**
   ```bash
   node seed-products.js
   ```

4. **Sử dụng API:**
   - Products sẽ có sẵn trong database
   - Sử dụng các endpoint API thông thường

## 📊 Dữ Liệu Mẫu

### Danh Mục Sản Phẩm
- **Thời trang:** Áo thun, Áo sơ mi, Áo khoác, Quần jean, Quần short, Váy, Đầm
- **Giày dép:** Giày thể thao, Giày da, Giày cao gót, Dép, Sandal
- **Phụ kiện:** Túi xách, Ví, Mũ, Khăn, Thắt lưng
- **Khác:** Đồng hồ, các sản phẩm khác

### Thuộc Tính Sản Phẩm
- **Màu sắc:** Đa dạng theo từng sản phẩm
- **Kích cỡ:** Từ XS đến XXL, hoặc theo số đo
- **Chất liệu:** Cotton, Denim, Da thật, Vải voan, Len, etc.
- **Kiểu dáng:** Basic, Oversize, Slim fit, Streetwear, etc.
- **Mẫu:** Trơn, Họa tiết, Kẻ sọc, Đan, etc.
- **Mùa:** Xuân, Hạ, Thu, Đông, Cả năm

## 🎯 Lợi Ích

### Tăng Đa Dạng Dữ Liệu
- **31 sản phẩm** thay vì chỉ vài mẫu
- **18 danh mục** khác nhau
- **Nhiều thương hiệu:** Local, International brands
- **Giá cả đa dạng:** Từ 180k đến 8.5 triệu

### Cải Thiện AI Training
- Nhiều context hơn cho mô hình AI
- Better understanding của patterns
- Improved description quality

### Testing & Demo
- Dễ dàng test các tính năng
- Demo với nhiều loại sản phẩm
- Validate API responses

## 🔧 Customization

### Thêm Sản Phẩm Mới

**Vào `sample-products.json`:**
```json
{
  "name": "Tên sản phẩm mới",
  "category": "Danh mục",
  "brand": "Thương hiệu",
  "price": 500000,
  "attributes": {
    "color": ["Màu 1", "Màu 2"],
    "size": ["S", "M", "L"],
    "material": "Chất liệu",
    "style": "Kiểu dáng",
    "pattern": "Mẫu",
    "season": "Mùa"
  }
}
```

### Modify Generation Script

**Trong `generate-descriptions-from-samples.js`:**
- Thay đổi `batchSize` để control tốc độ
- Thêm trend keywords cho categories mới
- Customize output format

## 📈 Kết Quả Mong Đợi

Sau khi chạy script, bạn sẽ có:

1. **31 mô tả sản phẩm** chất lượng cao với SEO optimization
2. **Dữ liệu đa dạng** cho training AI (18 danh mục, nhiều thương hiệu)
3. **Examples** để test và demo hệ thống
4. **Insights** về hiệu suất của mô hình AI
5. **Mock generator** hoạt động không cần API key

## 🚨 Lưu Ý

- **API Server** phải đang chạy trước khi generate
- **Rate Limiting:** Script tự động delay giữa các requests
- **Error Handling:** Tiếp tục với sản phẩm khác nếu có lỗi
- **File Output:** Kết quả lưu trong folder `generated-descriptions/`

## 🎉 Kết Luận

Với dữ liệu mới này, hệ thống AI sẽ có nhiều ví dụ hơn để học và tạo ra những mô tả sản phẩm chất lượng cao, đa dạng và phù hợp với thị trường Việt Nam.