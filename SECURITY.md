# 🔐 Security Guidelines

## ⚠️ QUAN TRỌNG: Bảo vệ thông tin nhạy cảm

### ❌ KHÔNG BAO GIỜ:

1. **Commit file `.env` lên Git**
   ```bash
   # File .env đã được thêm vào .gitignore
   # Kiểm tra:
   cat .gitignore | grep .env
   ```

2. **Đặt password thật vào `.env.example`**
   - File `.env.example` là template, sẽ được commit
   - Chỉ dùng placeholder values

3. **Share credentials trong code**
   ```javascript
   // ❌ KHÔNG làm thế này
   const password = 'mypassword123';
   
   // ✅ Làm thế này
   const password = process.env.PASSWORD;
   ```

4. **Commit API keys**
   - Hugging Face API key
   - Database credentials
   - Social media passwords

### ✅ LUÔN LUÔN:

1. **Sử dụng environment variables**
   ```javascript
   const apiKey = process.env.HUGGINGFACE_API_KEY;
   ```

2. **Kiểm tra trước khi commit**
   ```bash
   # Xem những file sẽ được commit
   git status
   
   # Đảm bảo .env KHÔNG có trong list
   ```

3. **Rotate credentials định kỳ**
   - Đổi password mỗi 3-6 tháng
   - Regenerate API keys khi cần

4. **Sử dụng 2FA (Two-Factor Authentication)**
   - Enable cho Facebook, TikTok
   - Enable cho GitHub, Hugging Face

---

## 🚨 Nếu đã leak credentials

### Bước 1: Đổi password NGAY LẬP TỨC
- Facebook: https://www.facebook.com/settings?tab=security
- TikTok: Settings > Security
- Hugging Face: https://huggingface.co/settings/tokens

### Bước 2: Xóa khỏi Git history (nếu đã commit)

```bash
# Cài đặt git-filter-repo
pip install git-filter-repo

# Xóa file khỏi history
git filter-repo --path .env --invert-paths

# Force push (NGUY HIỂM - chỉ làm nếu chắc chắn)
git push origin --force --all
```

### Bước 3: Revoke API keys
- Hugging Face: Delete old token, create new one
- Regenerate tất cả credentials

### Bước 4: Kiểm tra logs
- Check GitHub commits
- Check Docker Hub (nếu có)
- Check deployment logs

---

## 🔒 Best Practices

### 1. Phân quyền đúng

```bash
# File .env chỉ owner đọc được
chmod 600 .env

# Thư mục uploads
chmod 755 uploads/
```

### 2. Validate input

```javascript
// Luôn validate user input
const { body, validationResult } = require('express-validator');

app.post('/api/products', [
  body('productName').trim().escape(),
  body('price').isNumeric()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  // Process...
});
```

### 3. Rate limiting

```javascript
// Đã implement trong code
// Tăng cường với Redis nếu cần
```

### 4. HTTPS trong production

```nginx
# Nginx config
server {
    listen 443 ssl http2;
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
}
```

### 5. Database security

```javascript
// Không expose MongoDB port ra ngoài
// Sử dụng authentication
mongodb://username:password@localhost:27017/db

// Whitelist IP trong production
// MongoDB Atlas: Network Access
```

---

## 🛡️ Security Checklist

### Development
- [ ] `.env` trong `.gitignore`
- [ ] Không có credentials trong code
- [ ] Input validation implemented
- [ ] Rate limiting enabled
- [ ] Error messages không expose sensitive info

### Production
- [ ] HTTPS enabled
- [ ] Strong passwords
- [ ] 2FA enabled
- [ ] Database authentication
- [ ] Firewall configured
- [ ] Regular backups
- [ ] Monitoring & alerts
- [ ] Security headers (Helmet)
- [ ] CORS properly configured
- [ ] API authentication (JWT)

---

## 📞 Report Security Issues

Nếu phát hiện lỗ hổng bảo mật:

1. **KHÔNG** tạo public issue
2. Email: security@example.com
3. Mô tả chi tiết vấn đề
4. Đợi response trước khi public

---

## 📚 Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [MongoDB Security](https://www.mongodb.com/docs/manual/security/)

---

**Stay Safe! 🔐**