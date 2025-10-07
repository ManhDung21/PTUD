mongodb+srv://aiproduct:<Md140102>@cluster0.118.71.70.164/32.mongodb.net/?retryWrites=true&w=majority
mongodb+srv://aiproduct:<Md140102>@cluster0.118.71.70.164/32.mongodb.net/?retryWrites=true&w=majority
# 🏗️ System Architecture

Tài liệu kiến trúc hệ thống AI Product Description Generator.

---

## 📊 Tổng quan

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Web UI     │  │   Mobile     │  │  3rd Party   │      │
│  │  (Next.js)   │  │     App      │  │     API      │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                    ┌────────▼────────┐
                    │   API Gateway   │
                    │  (Express.js)   │
                    └────────┬────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
    ┌─────▼─────┐     ┌─────▼─────┐     ┌─────▼─────┐
    │  Product  │     │   Trend   │     │    AI     │
    │Controller │     │Controller │     │ Service   │
    └─────┬─────┘     └─────┬─────┘     └─────┬─────┘
          │                  │                  │
          │                  │         ┌────────┼────────┐
          │                  │         │                 │
          │                  │    ┌────▼────┐      ┌────▼────┐
          │                  │    │ Vision  │      │  Text   │
          │                  │    │ Service │      │  Gen    │
          │                  │    └────┬────┘      └────┬────┘
          │                  │         │                 │
          │                  │         └────────┬────────┘
          │                  │                  │
    ┌─────▼─────┐     ┌─────▼─────┐     ┌─────▼─────┐
    │  MongoDB  │     │  Crawler  │     │ AI Models │
    │ (Database)│     │  Service  │     │(HF/GPU)   │
    └───────────┘     └───────────┘     └───────────┘
```

---

## 🎯 Core Components

### 1. API Layer (Express.js)

**Trách nhiệm:**
- Nhận HTTP requests
- Routing
- Validation
- Authentication (future)
- Rate limiting
- Error handling

**Files:**
- `server.js` - Entry point
- `routes/api.js` - Route definitions
- `middleware/` - Middleware functions

### 2. Controller Layer

**Trách nhiệm:**
- Handle business logic
- Request/Response processing
- Data validation
- Call services

**Files:**
- `controllers/productController.js`
- `controllers/trendController.js`

### 3. Service Layer

**Trách nhiệm:**
- Core business logic
- AI processing
- External API calls
- Data transformation

**Files:**
- `services/aiService.js` - Main AI orchestrator
- `services/visionService.js` - Image analysis
- `services/textGenerationService.js` - Text generation
- `services/trendCrawlerService.js` - Trend crawling

### 4. Model Layer (MongoDB)

**Trách nhiệm:**
- Data schema definition
- Database operations
- Data validation
- Business methods

**Files:**
- `models/Product.js`
- `models/Description.js`
- `models/Trend.js`

### 5. Utility Layer

**Trách nhiệm:**
- Helper functions
- Image processing
- Prompt building
- Common utilities

**Files:**
- `utils/imageProcessor.js`
- `utils/promptBuilder.js`

---

## 🔄 Data Flow

### Flow 1: Full Product Processing

```
1. Client uploads image + product info
   ↓
2. Upload middleware saves image
   ↓
3. ProductController.processProduct()
   ↓
4. AIService.processProduct()
   ├─→ VisionService.analyzeImage()
   │   └─→ Hugging Face API / Self-hosted
   │       └─→ Returns: category, attributes, description
   │
   └─→ TextGenerationService.generateDescription()
       └─→ Hugging Face API / Self-hosted
           └─→ Returns: title, descriptions, keywords
   ↓
5. Save to MongoDB
   ├─→ Product model
   └─→ Description model
   ↓
6. Return response to client
```

### Flow 2: Trend Crawling

```
1. Client triggers crawl
   ↓
2. TrendController.crawlTikTok/Facebook()
   ↓
3. TrendCrawlerService
   ├─→ Launch Puppeteer browser
   ├─→ Navigate to platform
   ├─→ Extract data (keywords, hashtags)
   ├─→ Process and score
   └─→ Save to Trend model
   ↓
4. Background processing continues
   ↓
5. Client can query results later
```

---

## 🗄️ Database Schema

### Product Collection

```javascript
{
  _id: ObjectId,
  name: String,
  category: String,
  brand: String,
  price: Number,
  attributes: {
    color: [String],
    size: [String],
    material: String,
    style: String,
    pattern: String
  },
  images: [{
    url: String,
    filename: String,
    isPrimary: Boolean
  }],
  aiAnalysis: {
    visionResult: String,
    detectedAttributes: Map,
    confidence: Number,
    analyzedAt: Date
  },
  status: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Description Collection

```javascript
{
  _id: ObjectId,
  productId: ObjectId (ref: Product),
  title: String,
  shortDescription: String,
  fullDescription: String,
  seoKeywords: [String],
  suggestedCategory: String,
  generationParams: {
    model: String,
    temperature: Number,
    language: String
  },
  quality: {
    score: Number,
    readability: Number,
    seoScore: Number
  },
  isUsed: Boolean,
  platform: String,
  createdAt: Date
}
```

### Trend Collection

```javascript
{
  _id: ObjectId,
  platform: String,
  category: String,
  keywords: [{
    keyword: String,
    frequency: Number,
    score: Number
  }],
  hashtags: [{
    tag: String,
    count: Number,
    engagement: Number
  }],
  metrics: {
    trendingScore: Number,
    totalPosts: Number
  },
  status: String,
  expiresAt: Date,
  createdAt: Date
}
```

---

## 🤖 AI Models Integration

### Vision Models

**BLIP-2 (Default)**
- Model: `Salesforce/blip2-opt-2.7b`
- Size: 2.7B parameters
- VRAM: ~6GB
- Speed: Fast
- Use case: Quick analysis, low-resource

**LLaVA 1.5**
- Model: `llava-hf/llava-1.5-7b-hf`
- Size: 7B parameters
- VRAM: ~16GB
- Speed: Medium
- Use case: High accuracy

### Text Generation Models

**Qwen2 (Default)**
- Model: `Qwen/Qwen2-7B-Instruct`
- Size: 7B parameters
- Languages: Vietnamese, English, Chinese
- Use case: Vietnamese product descriptions

**Mistral**
- Model: `mistralai/Mistral-7B-Instruct-v0.2`
- Size: 7B parameters
- Languages: Primarily English
- Use case: High-quality English descriptions

### Integration Methods

**Method 1: Hugging Face Inference API**
```javascript
// Pros: Easy, no GPU needed, free tier
// Cons: Rate limits, cold start, slower

axios.post(
  'https://api-inference.huggingface.co/models/...',
  data,
  { headers: { Authorization: `Bearer ${API_KEY}` } }
)
```

**Method 2: Self-hosted**
```javascript
// Pros: No rate limits, faster, full control
// Cons: Need GPU, more complex setup

axios.post(
  'http://your-gpu-server:8000/analyze',
  data
)
```

---

## 🔐 Security Considerations

### Current Implementation

1. **Rate Limiting**
   - 10 requests/minute default
   - 5 requests/minute for AI processing
   - IP-based tracking

2. **File Upload Validation**
   - File type checking
   - Size limits (10MB)
   - Sanitization

3. **Input Validation**
   - Mongoose schema validation
   - Request body validation
   - SQL injection prevention (NoSQL)

### Recommended for Production

1. **Authentication**
   ```javascript
   // JWT-based auth
   const jwt = require('jsonwebtoken');
   ```

2. **API Keys**
   ```javascript
   // API key validation
   const validateApiKey = (req, res, next) => {
     const apiKey = req.headers['x-api-key'];
     // Validate...
   };
   ```

3. **HTTPS**
   - SSL/TLS certificates
   - Redirect HTTP to HTTPS

4. **CORS**
   - Whitelist specific origins
   - Credentials handling

5. **Helmet**
   - Security headers
   - XSS protection

---

## 📈 Scalability

### Current Limitations

- Single server instance
- No caching layer
- Synchronous AI processing
- No load balancing

### Scaling Strategies

**Horizontal Scaling**
```
┌─────────┐     ┌─────────┐     ┌─────────┐
│ Server  │     │ Server  │     │ Server  │
│    1    │     │    2    │     │    3    │
└────┬────┘     └────┬────┘     └────┬────┘
     │               │               │
     └───────────────┼───────────────┘
                     │
              ┌──────▼──────┐
              │Load Balancer│
              └─────────────┘
```

**Caching Layer**
```javascript
// Redis for caching AI results
const redis = require('redis');
const cache = redis.createClient();

// Cache image analysis
const cacheKey = `vision:${imageHash}`;
const cached = await cache.get(cacheKey);
if (cached) return JSON.parse(cached);
```

**Queue System**
```javascript
// Bull for background jobs
const Queue = require('bull');
const aiQueue = new Queue('ai-processing');

// Add job
aiQueue.add({ productId, imagePath });

// Process job
aiQueue.process(async (job) => {
  await processProduct(job.data);
});
```

**Database Sharding**
```
Products by category:
- Shard 1: Clothing
- Shard 2: Shoes
- Shard 3: Accessories
```

---

## 🔧 Configuration Management

### Environment-based Config

```javascript
// config/index.js
module.exports = {
  development: {
    mongodb: 'mongodb://localhost:27017/dev',
    aiTimeout: 60000,
    logLevel: 'debug'
  },
  production: {
    mongodb: process.env.MONGODB_URI,
    aiTimeout: 120000,
    logLevel: 'error'
  }
}[process.env.NODE_ENV || 'development'];
```

---

## 📊 Monitoring & Logging

### Logging Strategy

```javascript
// Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Log AI processing
logger.info('AI processing started', {
  productId,
  model: 'BLIP-2',
  timestamp: Date.now()
});
```

### Metrics to Track

- Request count by endpoint
- AI processing time
- Error rates
- Database query time
- Cache hit/miss ratio
- Trend crawl success rate

---

## 🚀 Future Enhancements

### Phase 2
- [ ] User authentication & authorization
- [ ] Multi-language support (EN, VI, CN)
- [ ] Batch processing API
- [ ] Webhook notifications
- [ ] Advanced analytics dashboard

### Phase 3
- [ ] Fine-tuned models for fashion
- [ ] Real-time collaboration
- [ ] A/B testing for descriptions
- [ ] Integration with e-commerce platforms
- [ ] Mobile app

### Phase 4
- [ ] AI model marketplace
- [ ] Custom model training
- [ ] White-label solution
- [ ] Enterprise features

---

## 📚 References

- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [MongoDB Schema Design](https://www.mongodb.com/docs/manual/core/data-modeling-introduction/)
- [Hugging Face Inference API](https://huggingface.co/docs/api-inference/index)
- [Node.js Performance](https://nodejs.org/en/docs/guides/simple-profiling/)

---

**Maintained by: Development Team**
**Last updated: 2024-01-15**