# 🚀 Deployment Guide

Hướng dẫn deploy ứng dụng lên production.

---

## 📋 Checklist trước khi deploy

- [ ] Test đầy đủ trên local
- [ ] Cấu hình environment variables
- [ ] Setup MongoDB production
- [ ] Chuẩn bị GPU server (nếu self-host models)
- [ ] Domain name (optional)
- [ ] SSL certificate (khuyến nghị)

---

## 🗄️ Option 1: Deploy Backend lên Railway

Railway là platform dễ sử dụng, có free tier.

### Bước 1: Chuẩn bị

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login
```

### Bước 2: Deploy

```bash
# Tạo project mới
railway init

# Link với project
railway link

# Set environment variables
railway variables set MONGODB_URI="your-mongodb-uri"
railway variables set HUGGINGFACE_API_KEY="your-api-key"
railway variables set NODE_ENV="production"

# Deploy
railway up
```

### Bước 3: Setup MongoDB Atlas

1. Truy cập: https://www.mongodb.com/cloud/atlas
2. Tạo free cluster
3. Tạo database user
4. Whitelist IP: 0.0.0.0/0 (allow all)
5. Copy connection string
6. Update Railway env: `MONGODB_URI`

---

## 🐳 Option 2: Deploy với Docker

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["node", "server.js"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/product-description-ai
      - HUGGINGFACE_API_KEY=${HUGGINGFACE_API_KEY}
    depends_on:
      - mongo
    restart: unless-stopped

  mongo:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

volumes:
  mongo-data:
```

### Deploy

```bash
# Build và run
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## ☁️ Option 3: Deploy lên VPS (DigitalOcean, AWS, etc.)

### Bước 1: Setup VPS

```bash
# SSH vào server
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-6.0.list
apt update
apt install -y mongodb-org

# Start MongoDB
systemctl start mongod
systemctl enable mongod

# Install PM2
npm install -g pm2
```

### Bước 2: Deploy code

```bash
# Clone repository
git clone your-repo-url
cd your-repo

# Install dependencies
npm install --production

# Setup environment
cp .env.example .env
nano .env  # Edit với production values

# Start với PM2
pm2 start server.js --name "product-ai"
pm2 save
pm2 startup
```

### Bước 3: Setup Nginx (reverse proxy)

```bash
# Install Nginx
apt install -y nginx

# Create config
nano /etc/nginx/sites-available/product-ai
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

```bash
# Enable site
ln -s /etc/nginx/sites-available/product-ai /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Bước 4: Setup SSL với Let's Encrypt

```bash
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get certificate
certbot --nginx -d your-domain.com

# Auto-renewal
certbot renew --dry-run
```

---

## 🎮 Setup GPU Server cho Self-hosted Models

### Option A: RunPod

1. Truy cập: https://www.runpod.io/
2. Chọn GPU (RTX 3090 hoặc A4000)
3. Deploy template: PyTorch
4. Install dependencies:

```bash
pip install transformers torch accelerate
pip install fastapi uvicorn pillow
```

5. Tạo API server:

```python
# model_server.py
from fastapi import FastAPI, File, UploadFile
from transformers import AutoProcessor, AutoModelForCausalLM
from PIL import Image
import torch

app = FastAPI()

# Load models
vision_model = AutoModelForCausalLM.from_pretrained("Salesforce/blip2-opt-2.7b")
text_model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2-7B-Instruct")

@app.post("/analyze")
async def analyze_image(image: UploadFile):
    # Process image
    img = Image.open(image.file)
    # ... AI processing
    return {"result": "..."}

@app.post("/generate")
async def generate_text(prompt: str):
    # Generate text
    # ... AI processing
    return {"generated_text": "..."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

6. Run server:
```bash
python model_server.py
```

7. Update backend .env:
```env
AI_MODEL_ENDPOINT=http://your-runpod-ip:8000
```

### Option B: Google Colab (Free, nhưng không stable)

1. Tạo notebook mới
2. Enable GPU: Runtime > Change runtime type > GPU
3. Install và run model server
4. Expose với ngrok:

```python
!pip install pyngrok
from pyngrok import ngrok

# Start ngrok tunnel
public_url = ngrok.connect(8000)
print(f"Public URL: {public_url}")
```

---

## 🔒 Security Best Practices

### 1. Environment Variables

```bash
# Không commit .env file
echo ".env" >> .gitignore

# Sử dụng secrets management
# Railway: railway variables
# Docker: docker secrets
# VPS: environment variables
```

### 2. Rate Limiting

```javascript
// Đã implement trong code
// Có thể tăng cường với Redis
```

### 3. Authentication

```javascript
// Thêm JWT authentication cho production
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

### 4. CORS

```javascript
// Update CORS config cho production
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS.split(','),
  credentials: true
}));
```

### 5. Helmet

```bash
npm install helmet
```

```javascript
const helmet = require('helmet');
app.use(helmet());
```

---

## 📊 Monitoring

### PM2 Monitoring

```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs

# Restart on crash
pm2 restart product-ai
```

### Setup Logging

```bash
npm install winston
```

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

---

## 🔄 CI/CD với GitHub Actions

`.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Deploy to Railway
      run: |
        npm install -g @railway/cli
        railway up
      env:
        RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

---

## 📈 Performance Optimization

### 1. Caching

```bash
npm install redis
```

```javascript
const redis = require('redis');
const client = redis.createClient();

// Cache AI results
async function getCachedResult(key) {
  const cached = await client.get(key);
  if (cached) return JSON.parse(cached);
  return null;
}
```

### 2. Database Indexing

```javascript
// Đã có trong models
// Kiểm tra indexes
db.products.getIndexes()
```

### 3. Load Balancing

Sử dụng Nginx hoặc HAProxy cho multiple instances.

---

## 🆘 Troubleshooting

### Lỗi: Out of Memory

```bash
# Tăng memory limit cho Node.js
node --max-old-space-size=4096 server.js

# Hoặc trong PM2
pm2 start server.js --node-args="--max-old-space-size=4096"
```

### Lỗi: MongoDB connection timeout

```javascript
// Tăng timeout trong connection string
mongodb://localhost:27017/db?connectTimeoutMS=30000&socketTimeoutMS=30000
```

### Lỗi: AI model timeout

```javascript
// Tăng timeout trong axios config
timeout: 120000 // 2 minutes
```

---

## ✅ Post-deployment Checklist

- [ ] Test tất cả endpoints
- [ ] Monitor logs trong 24h đầu
- [ ] Setup backup cho database
- [ ] Configure auto-scaling (nếu cần)
- [ ] Setup monitoring alerts
- [ ] Document API cho team
- [ ] Update DNS records
- [ ] Test SSL certificate

---

**Good luck với deployment! 🚀**