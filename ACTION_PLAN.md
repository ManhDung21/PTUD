# 🎯 ACTION PLAN - Kế Hoạch Hành Động Cụ Thể

## 📅 HÔM NAY (2-3 giờ)

### ✅ Bước 1: Kiểm Tra & Setup (30 phút)

**Commands:**
```bash
# 1. Kiểm tra MongoDB
net start MongoDB
mongosh

# 2. Kiểm tra dependencies
npm list

# 3. Setup .env
copy .env.example .env
notepad .env
```

**Trong file .env, thêm:**
```env
# Chọn 1 trong 2:
OPENAI_API_KEY=sk-your-key-here
# HOẶC
ANTHROPIC_API_KEY=sk-ant-your-key-here

# Cấu hình
VISION_PROVIDER=gpt
SENTIMENT_PROVIDER=local
```

**Checklist:**
- [ ] MongoDB đang chạy
- [ ] .env đã có API key
- [ ] npm install đã chạy

---

### ✅ Bước 2: Chạy Demo & Tests (1 giờ)

**Test 1: Demo (không cần API key)**
```bash
node demo-quality-analyzer.js
```
**Expected:** Hiển thị phân tích 2 sản phẩm với màu sắc

**Test 2: Simple Test (cần API key)**
```bash
node test-quality-simple.js
```
**Expected:** 
```
✅ Connected to MongoDB
✅ Test product created
✅ Analysis completed in X.XXs
✅ Cleanup successful
```

**Test 3: Start Server**
```bash
npm start
```
**Expected:** Server running on port 5000

**Test 4: Health Check (terminal mới)**
```bash
curl http://localhost:5000/api/health
```

**Checklist:**
- [ ] Demo chạy thành công
- [ ] Simple test pass
- [ ] Server khởi động OK
- [ ] Health check trả về 200

---

### ✅ Bước 3: Đọc Documentation (30 phút)

**Đọc theo thứ tự:**
1. `START_HERE.md` (10 phút)
2. `QUALITY_ANALYZER_QUICKSTART.md` (15 phút)
3. `QUALITY_ANALYZER_INDEX.md` (5 phút)

**Checklist:**
- [ ] Hiểu cách hệ thống hoạt động
- [ ] Biết 7 API endpoints
- [ ] Hiểu cost estimation

---

### ✅ Bước 4: Test API với Postman (30 phút)

**Setup Postman:**
1. Mở Postman
2. Create new collection: "Quality Analyzer"
3. Add requests:

**Request 1: Create Product**
```
POST http://localhost:5000/api/products
Content-Type: application/json

{
  "name": "Áo Thun Nam Basic",
  "category": "Fashion",
  "brand": "Local Brand",
  "price": 299000,
  "description": "Áo thun nam chất liệu cotton 100%",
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
    },
    {
      "text": "Giao hàng nhanh",
      "rating": 4
    }
  ]
}
```
**Save productId từ response!**

**Request 2: Analyze Product**
```
POST http://localhost:5000/api/quality/analyze/{{productId}}
```

**Request 3: Get Report**
```
GET http://localhost:5000/api/quality/report/{{productId}}
```

**Request 4: Get Statistics**
```
GET http://localhost:5000/api/quality/statistics
```

**Checklist:**
- [ ] Product created successfully
- [ ] Analysis completed
- [ ] Report retrieved
- [ ] Statistics working

---

## 📅 TUẦN NÀY (8-12 giờ)

### 🔧 Ngày 1-2: Production Configuration (4 giờ)

**Task 1: Setup Logging (1 giờ)**

Tạo file `config/database.js`:
```javascript
const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
    });
    
    logger.info('✅ MongoDB connected');
    await createIndexes();
  } catch (error) {
    logger.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const createIndexes = async () => {
  const Product = require('../models/Product');
  
  await Product.collection.createIndex({ 
    'qualityAnalysis.finalAssessment.overallScore': -1 
  });
  await Product.collection.createIndex({ category: 1 });
  await Product.collection.createIndex({ createdAt: -1 });
  
  logger.info('✅ Database indexes created');
};

module.exports = connectDB;
```

Update `server.js`:
```javascript
const connectDB = require('./config/database');

// Replace mongoose.connect with:
connectDB();
```

**Checklist:**
- [ ] Database config created
- [ ] Indexes created
- [ ] Logging working

---

**Task 2: Implement Caching (2 giờ)**

Tạo file `services/cacheService.js`:
```javascript
class CacheService {
  constructor() {
    this.cache = new Map();
    this.ttl = 3600000; // 1 hour
  }
  
  set(key, value, ttl = this.ttl) {
    this.cache.set(key, {
      value,
      expires: Date.now() + ttl
    });
  }
  
  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expires) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }
  
  delete(key) {
    this.cache.delete(key);
  }
  
  clear() {
    this.cache.clear();
  }
  
  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

module.exports = new CacheService();
```

Update `services/qualityAnalyzerService.js`:
```javascript
const cache = require('./cacheService');

// Add to analyzeProduct method:
async analyzeProduct(productId) {
  // Check cache
  const cacheKey = `quality:${productId}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    logger.info('📦 Cache hit', { productId });
    return cached;
  }
  
  // ... existing code ...
  
  // Cache result
  cache.set(cacheKey, result);
  logger.info('💾 Cached result', { productId });
  
  return result;
}
```

**Checklist:**
- [ ] Cache service created
- [ ] Integrated into quality analyzer
- [ ] Tested cache hit/miss

---

**Task 3: Add Request Logging (1 giờ)**

Tạo file `middleware/requestLogger.js`:
```javascript
const logger = require('../utils/logger');

module.exports = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    logger.info('HTTP Request', {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    });
  });
  
  next();
};
```

Update `server.js`:
```javascript
const requestLogger = require('./middleware/requestLogger');

// Add after body parser:
app.use(requestLogger);
```

**Checklist:**
- [ ] Request logger created
- [ ] Added to server
- [ ] Logs visible in console

---

### 🎨 Ngày 3-4: Basic Frontend (4 giờ)

**Option A: Simple HTML Dashboard (Nhanh - 2 giờ)**

Tạo file `public/dashboard.html`:
```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Quality Analyzer Dashboard</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    .score-badge {
      font-size: 2rem;
      font-weight: bold;
    }
    .grade-A { color: #28a745; }
    .grade-B { color: #17a2b8; }
    .grade-C { color: #ffc107; }
    .grade-D { color: #fd7e14; }
    .grade-F { color: #dc3545; }
  </style>
</head>
<body>
  <nav class="navbar navbar-dark bg-dark">
    <div class="container-fluid">
      <span class="navbar-brand">Quality Analyzer Dashboard</span>
    </div>
  </nav>

  <div class="container mt-4">
    <!-- Statistics -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card">
          <div class="card-body text-center">
            <h5 class="card-title">Total Analyzed</h5>
            <p class="card-text display-4" id="totalAnalyzed">0</p>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card">
          <div class="card-body text-center">
            <h5 class="card-title">Average Score</h5>
            <p class="card-text display-4" id="avgScore">0</p>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card">
          <div class="card-body text-center">
            <h5 class="card-title">High Quality</h5>
            <p class="card-text display-4 text-success" id="highQuality">0</p>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card">
          <div class="card-body text-center">
            <h5 class="card-title">Low Quality</h5>
            <p class="card-text display-4 text-danger" id="lowQuality">0</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Products Table -->
    <div class="card">
      <div class="card-header">
        <h5>Products</h5>
      </div>
      <div class="card-body">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Quality Score</th>
              <th>Grade</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="productsTable">
            <tr>
              <td colspan="5" class="text-center">Loading...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- Report Modal -->
  <div class="modal fade" id="reportModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Quality Report</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body" id="reportContent">
          Loading...
        </div>
      </div>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
  <script>
    const API_URL = 'http://localhost:5000/api';

    // Load statistics
    async function loadStats() {
      try {
        const response = await fetch(`${API_URL}/quality/statistics`);
        const data = await response.json();
        
        document.getElementById('totalAnalyzed').textContent = data.totalAnalyzed;
        document.getElementById('avgScore').textContent = data.averageScore.toFixed(1);
        document.getElementById('highQuality').textContent = data.highQualityCount;
        document.getElementById('lowQuality').textContent = data.lowQualityCount;
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    }

    // Load products
    async function loadProducts() {
      try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        
        const tbody = document.getElementById('productsTable');
        tbody.innerHTML = '';
        
        products.forEach(product => {
          const score = product.qualityAnalysis?.finalAssessment?.overallScore || 'N/A';
          const grade = product.qualityAnalysis?.finalAssessment?.qualityGrade || 'N/A';
          
          const row = `
            <tr>
              <td>${product.name}</td>
              <td>${product.category}</td>
              <td>${score}</td>
              <td><span class="badge grade-${grade}">${grade}</span></td>
              <td>
                <button class="btn btn-sm btn-primary" onclick="analyzeProduct('${product._id}')">
                  Analyze
                </button>
                <button class="btn btn-sm btn-info" onclick="viewReport('${product._id}')">
                  View Report
                </button>
              </td>
            </tr>
          `;
          tbody.innerHTML += row;
        });
      } catch (error) {
        console.error('Error loading products:', error);
      }
    }

    // Analyze product
    async function analyzeProduct(productId) {
      try {
        const response = await fetch(`${API_URL}/quality/analyze/${productId}`, {
          method: 'POST'
        });
        
        if (response.ok) {
          alert('Analysis started! Refreshing...');
          loadProducts();
          loadStats();
        } else {
          alert('Error analyzing product');
        }
      } catch (error) {
        console.error('Error:', error);
        alert('Error analyzing product');
      }
    }

    // View report
    async function viewReport(productId) {
      try {
        const response = await fetch(`${API_URL}/quality/report/${productId}`);
        const report = await response.json();
        
        const content = `
          <div class="text-center mb-4">
            <h2 class="score-badge grade-${report.finalAssessment.qualityGrade}">
              ${report.finalAssessment.overallScore}/100
            </h2>
            <p class="lead">Grade: ${report.finalAssessment.qualityGrade}</p>
          </div>
          
          <h5>Image Quality</h5>
          <p>Score: ${report.imageQuality.overallScore}/100</p>
          <ul>
            ${report.imageQuality.strengths.map(s => `<li>${s}</li>`).join('')}
          </ul>
          
          <h5>Fraud Detection</h5>
          <p>Trust Score: ${report.fraudDetection.trustScore}/100</p>
          <p>Risk Level: ${report.fraudDetection.misleadingRisk}</p>
          
          <h5>Sentiment Analysis</h5>
          <p>Overall: ${report.sentimentAnalysis.overallSentiment}</p>
          <p>Positive: ${report.sentimentAnalysis.positivePercentage}%</p>
          
          <h5>Recommendations</h5>
          <ul>
            ${report.finalAssessment.recommendations.map(r => `<li>${r}</li>`).join('')}
          </ul>
        `;
        
        document.getElementById('reportContent').innerHTML = content;
        new bootstrap.Modal(document.getElementById('reportModal')).show();
      } catch (error) {
        console.error('Error loading report:', error);
        alert('Error loading report');
      }
    }

    // Initialize
    loadStats();
    loadProducts();
    
    // Refresh every 30 seconds
    setInterval(() => {
      loadStats();
      loadProducts();
    }, 30000);
  </script>
</body>
</html>
```

Update `server.js`:
```javascript
// Serve static files
app.use(express.static('public'));

// Dashboard route
app.get('/dashboard', (req, res) => {
  res.sendFile(__dirname + '/public/dashboard.html');
});
```

**Test:**
```bash
# Start server
npm start

# Open browser
http://localhost:5000/dashboard
```

**Checklist:**
- [ ] Dashboard HTML created
- [ ] Static files served
- [ ] Dashboard accessible
- [ ] Statistics loading
- [ ] Products table working
- [ ] Analyze button working
- [ ] View report working

---

### 📊 Ngày 5: Testing & Documentation (2 giờ)

**Task 1: Full Testing (1 giờ)**

```bash
# Run all tests
node test-quality-analyzer.js

# Test API endpoints
# Use Postman collection

# Test dashboard
# Open http://localhost:5000/dashboard
```

**Checklist:**
- [ ] All unit tests pass
- [ ] All API endpoints work
- [ ] Dashboard fully functional
- [ ] No console errors

---

**Task 2: Update Documentation (1 giờ)**

Create `DEPLOYMENT_GUIDE.md`:
```markdown
# Deployment Guide

## Prerequisites
- Node.js 18+
- MongoDB
- API keys (OpenAI or Anthropic)

## Steps
1. Clone repository
2. Install dependencies: `npm install`
3. Configure .env
4. Start MongoDB
5. Run migrations (if any)
6. Start server: `npm start`

## Production Checklist
- [ ] Environment variables configured
- [ ] Database indexes created
- [ ] Logging enabled
- [ ] Monitoring setup
- [ ] Backups configured
```

**Checklist:**
- [ ] Deployment guide created
- [ ] README updated
- [ ] API docs reviewed

---

## 📅 TUẦN SAU (16-24 giờ)

### 🚀 Deployment to Production

**Day 1-2: Choose & Setup Hosting (4 giờ)**

**Option 1: Railway (Recommended)**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Add MongoDB
railway add

# Set environment variables
railway variables set OPENAI_API_KEY=your-key
railway variables set NODE_ENV=production

# Deploy
railway up

# Get URL
railway domain
```

**Option 2: Heroku**
```bash
# Install Heroku CLI
# Download from: https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create your-app-name

# Add MongoDB
heroku addons:create mongolab:sandbox

# Set config
heroku config:set OPENAI_API_KEY=your-key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Open
heroku open
```

**Checklist:**
- [ ] Hosting platform chosen
- [ ] Account created
- [ ] Database provisioned
- [ ] Environment variables set
- [ ] App deployed
- [ ] URL accessible

---

**Day 3-4: Monitoring & Optimization (8 giờ)**

**Setup Monitoring:**

1. **Error Tracking - Sentry**
```bash
npm install @sentry/node

# In server.js:
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});

app.use(Sentry.Handlers.errorHandler());
```

2. **Uptime Monitoring - UptimeRobot**
- Sign up: https://uptimerobot.com
- Add monitor for your URL
- Setup alerts

3. **Cost Monitoring**
Create `scripts/check-costs.js`:
```javascript
const fs = require('fs');
const logger = require('../utils/logger');

// Parse API cost logs
const logs = fs.readFileSync('logs/api-costs.log', 'utf8');
const lines = logs.split('\n').filter(l => l.trim());

let totalCost = 0;
lines.forEach(line => {
  try {
    const data = JSON.parse(line);
    if (data.cost) totalCost += data.cost;
  } catch (e) {}
});

console.log(`Total API Cost: $${totalCost.toFixed(2)}`);
```

**Checklist:**
- [ ] Sentry configured
- [ ] Uptime monitoring active
- [ ] Cost tracking working
- [ ] Alerts configured

---

**Day 5: Load Testing (4 giờ)**

Install Artillery:
```bash
npm install -g artillery
```

Create `load-test.yml`:
```yaml
config:
  target: 'http://localhost:5000'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: "Analyze Product"
    flow:
      - post:
          url: "/api/quality/analyze/{{productId}}"
```

Run test:
```bash
artillery run load-test.yml
```

**Checklist:**
- [ ] Load test configured
- [ ] Baseline performance measured
- [ ] Bottlenecks identified
- [ ] Optimizations applied

---

## 🎯 SUMMARY CHECKLIST

### ✅ Phase 1: Setup (DONE TODAY)
- [ ] MongoDB running
- [ ] .env configured
- [ ] Demo tested
- [ ] Simple test passed
- [ ] Server started
- [ ] API tested
- [ ] Documentation read

### ✅ Phase 2: Production Config (THIS WEEK)
- [ ] Logging setup
- [ ] Caching implemented
- [ ] Database indexes created
- [ ] Request logging added
- [ ] Basic dashboard created

### ✅ Phase 3: Deployment (NEXT WEEK)
- [ ] Hosting chosen
- [ ] App deployed
- [ ] Monitoring setup
- [ ] Load tested
- [ ] Documentation updated

---

## 📊 PROGRESS TRACKER

```
Day 1:  [████████░░] 80% - Setup & Testing
Day 2:  [████░░░░░░] 40% - Production Config
Day 3:  [████░░░░░░] 40% - Production Config
Day 4:  [████░░░░░░] 40% - Frontend
Day 5:  [██░░░░░░░░] 20% - Testing
Week 2: [░░░░░░░░░░]  0% - Deployment
```

---

## 🎯 NEXT IMMEDIATE ACTIONS

**Right Now (5 minutes):**
```bash
node demo-quality-analyzer.js
```

**Today (2 hours):**
```bash
# Setup .env
copy .env.example .env
# Add API key

# Test
node test-quality-simple.js

# Start server
npm start
```

**This Week:**
- Implement caching
- Create dashboard
- Full testing

**Next Week:**
- Deploy to production
- Setup monitoring
- Optimize performance

---

**🚀 Bắt đầu ngay! Good luck!**