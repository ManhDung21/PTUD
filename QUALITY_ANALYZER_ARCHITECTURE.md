# 🏗️ Quality Analyzer - System Architecture

## 📊 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT / FRONTEND                        │
│                    (Postman, Browser, Mobile App)                │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP/REST API
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EXPRESS.JS SERVER                           │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    API Routes Layer                       │  │
│  │  /api/quality/analyze/:id                                 │  │
│  │  /api/quality/batch-analyze                               │  │
│  │  /api/quality/report/:id                                  │  │
│  │  /api/quality/compare                                     │  │
│  │  /api/quality/statistics                                  │  │
│  └────────────────────────┬─────────────────────────────────┘  │
│                            │                                     │
│  ┌────────────────────────▼─────────────────────────────────┐  │
│  │                 Quality Controller                        │  │
│  │  - Request validation                                     │  │
│  │  - Error handling                                         │  │
│  │  - Response formatting                                    │  │
│  └────────────────────────┬─────────────────────────────────┘  │
│                            │                                     │
└────────────────────────────┼─────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   QUALITY ANALYZER SERVICE                       │
│                     (Main Orchestrator)                          │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  analyzeProduct(productId, options)                       │  │
│  │  ├─ Get product from DB                                   │  │
│  │  ├─ Call Vision Service (if enabled)                      │  │
│  │  ├─ Call Sentiment Service (if enabled)                   │  │
│  │  ├─ Generate final assessment                             │  │
│  │  └─ Save results to DB                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
└───────┬─────────────────────┬─────────────────────┬─────────────┘
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐   ┌──────────────────┐   ┌──────────────────┐
│ Vision Service│   │ Sentiment Service│   │  MongoDB         │
│               │   │                  │   │                  │
│ ┌───────────┐ │   │ ┌──────────────┐ │   │ ┌──────────────┐ │
│ │GPT Vision │ │   │ │   OpenAI     │ │   │ │   Products   │ │
│ │  Service  │ │   │ │   Provider   │ │   │ │  Collection  │ │
│ └─────┬─────┘ │   │ └──────────────┘ │   │ └──────────────┘ │
│       │       │   │                  │   │                  │
│ ┌─────▼─────┐ │   │ ┌──────────────┐ │   │ ┌──────────────┐ │
│ │  Claude   │ │   │ │  Anthropic   │ │   │ │ Descriptions │ │
│ │  Vision   │ │   │ │   Provider   │ │   │ │  Collection  │ │
│ │  Service  │ │   │ └──────────────┘ │   │ └──────────────┘ │
│ └───────────┘ │   │                  │   │                  │
│               │   │ ┌──────────────┐ │   │ ┌──────────────┐ │
│               │   │ │    Local     │ │   │ │    Trends    │ │
│               │   │ │   Provider   │ │   │ │  Collection  │ │
│               │   │ └──────────────┘ │   │ └──────────────┘ │
└───────┬───────┘   └──────────────────┘   └──────────────────┘
        │
        ▼
┌───────────────────────────────────────────┐
│         EXTERNAL AI APIs                  │
│                                           │
│  ┌─────────────────────────────────────┐ │
│  │  OpenAI API                         │ │
│  │  - GPT-4 Vision                     │ │
│  │  - gpt-4-vision-preview             │ │
│  │  - Image analysis                   │ │
│  │  - Text generation                  │ │
│  └─────────────────────────────────────┘ │
│                                           │
│  ┌─────────────────────────────────────┐ │
│  │  Anthropic API                      │ │
│  │  - Claude 3 Opus                    │ │
│  │  - Claude 3 Sonnet                  │ │
│  │  - Claude 3 Haiku                   │ │
│  │  - Vision + Text                    │ │
│  └─────────────────────────────────────┘ │
└───────────────────────────────────────────┘
```

---

## 🔄 Data Flow

### 1. Single Product Analysis Flow

```
┌─────────┐
│ Client  │
└────┬────┘
     │ POST /api/quality/analyze/:productId
     │ { includeImageAnalysis: true, ... }
     ▼
┌─────────────────┐
│ Quality         │
│ Controller      │
└────┬────────────┘
     │ 1. Validate request
     │ 2. Extract options
     ▼
┌─────────────────────────┐
│ Quality Analyzer        │
│ Service                 │
└────┬────────────────────┘
     │ 1. Get product from DB
     │
     ▼
┌─────────────────┐
│ MongoDB         │
│ Product.findById│
└────┬────────────┘
     │ Product data
     ▼
┌─────────────────────────┐
│ Quality Analyzer        │
│ Service                 │
└────┬────────────────────┘
     │ 2. Analyze image quality
     │
     ▼
┌─────────────────┐
│ Vision Service  │
│ (GPT/Claude)    │
└────┬────────────┘
     │ Call AI API
     ▼
┌─────────────────┐
│ OpenAI/         │
│ Anthropic API   │
└────┬────────────┘
     │ Analysis result
     ▼
┌─────────────────────────┐
│ Quality Analyzer        │
│ Service                 │
└────┬────────────────────┘
     │ 3. Compare with description
     │
     ▼
┌─────────────────┐
│ Vision Service  │
└────┬────────────┘
     │ Comparison result
     ▼
┌─────────────────────────┐
│ Quality Analyzer        │
│ Service                 │
└────┬────────────────────┘
     │ 4. Analyze reviews
     │
     ▼
┌─────────────────┐
│ Sentiment       │
│ Service         │
└────┬────────────┘
     │ Sentiment result
     ▼
┌─────────────────────────┐
│ Quality Analyzer        │
│ Service                 │
└────┬────────────────────┘
     │ 5. Generate final assessment
     │ 6. Save to DB
     │
     ▼
┌─────────────────┐
│ MongoDB         │
│ Product.save()  │
└────┬────────────┘
     │ Saved
     ▼
┌─────────────────────────┐
│ Quality Analyzer        │
│ Service                 │
└────┬────────────────────┘
     │ Return result
     ▼
┌─────────────────┐
│ Quality         │
│ Controller      │
└────┬────────────┘
     │ Format response
     ▼
┌─────────┐
│ Client  │
└─────────┘
```

---

## 🧩 Component Details

### 1. Quality Analyzer Service

**Responsibilities:**
- Orchestrate analysis workflow
- Coordinate between services
- Generate final assessment
- Save results to database

**Key Methods:**
```javascript
analyzeProduct(productId, options)
batchAnalyze(productIds, options)
_analyzeImageQuality(imageUrl, product)
_compareWithDescription(imageUrl, description, product)
_analyzeReviews(reviews, product)
_generateFinalAssessment(analyses, product)
_saveAnalysisResults(product, results)
```

---

### 2. Vision Services

#### GPT Vision Service

**Responsibilities:**
- Analyze product quality from images
- Compare images with descriptions
- Analyze multiple images

**Key Methods:**
```javascript
analyzeProductQuality(imageUrl, productInfo)
compareImageWithDescription(imageUrl, description, productInfo)
analyzeMultipleImages(imageUrls, productInfo)
_buildQualityPrompt(productInfo)
_parseQualityAnalysis(response)
```

**API Integration:**
```javascript
POST https://api.openai.com/v1/chat/completions
Headers:
  Authorization: Bearer ${OPENAI_API_KEY}
Body:
  {
    model: "gpt-4-vision-preview",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: "..." },
          { type: "image_url", image_url: { url: "..." } }
        ]
      }
    ]
  }
```

#### Claude Vision Service

**Responsibilities:**
- Same as GPT Vision
- Handle base64 image encoding

**Key Methods:**
```javascript
analyzeProductQuality(imageSource, productInfo)
compareImageWithDescription(imageSource, description, productInfo)
analyzeMultipleImages(imageSources, productInfo)
_prepareImageContent(imageSource)
```

**API Integration:**
```javascript
POST https://api.anthropic.com/v1/messages
Headers:
  x-api-key: ${ANTHROPIC_API_KEY}
  anthropic-version: 2023-06-01
Body:
  {
    model: "claude-3-opus-20240229",
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", data: "..." } },
          { type: "text", text: "..." }
        ]
      }
    ]
  }
```

---

### 3. Sentiment Service

**Responsibilities:**
- Analyze sentiment from reviews
- Aggregate multiple reviews
- Generate recommendations

**Key Methods:**
```javascript
analyzeReviews(reviews, productInfo)
_analyzeSingleReview(review)
_analyzeWithOpenAI(text, rating)
_analyzeWithClaude(text, rating)
_analyzeLocally(text, rating)
_aggregateAnalyses(analyses, productInfo)
```

**Providers:**

1. **OpenAI Provider:**
   - Uses GPT-3.5-turbo
   - High accuracy
   - Costs ~$0.002 per review

2. **Anthropic Provider:**
   - Uses Claude 3 Haiku
   - Fast and cheap
   - Costs ~$0.001 per review

3. **Local Provider:**
   - Rule-based analysis
   - Free
   - ~70-80% accuracy

---

### 4. Quality Controller

**Responsibilities:**
- Handle HTTP requests
- Validate input
- Format responses
- Error handling

**Endpoints:**

| Endpoint | Method | Handler |
|----------|--------|---------|
| `/api/quality/analyze/:productId` | POST | `analyzeProduct` |
| `/api/quality/batch-analyze` | POST | `batchAnalyze` |
| `/api/quality/report/:productId` | GET | `getQualityReport` |
| `/api/quality/compare` | POST | `compareProducts` |
| `/api/quality/statistics` | GET | `getStatistics` |
| `/api/quality/report/:productId` | DELETE | `deleteQualityReport` |
| `/api/quality/info` | GET | `getServiceInfo` |

---

## 💾 Database Schema

### Product Model (Updated)

```javascript
{
  _id: ObjectId,
  name: String,
  category: String,
  price: Number,
  description: String,
  images: [
    {
      url: String,
      isPrimary: Boolean
    }
  ],
  
  // NEW: Quality Analysis
  qualityAnalysis: {
    lastAnalyzedAt: Date,
    overallScore: Number,      // 0-100
    qualityGrade: String,      // A+, A, B, C, D, F
    trustScore: Number,        // 0-100
    summary: String,
    fullReport: Mixed          // Complete analysis data
  },
  
  // NEW: Customer Reviews
  reviews: [
    {
      text: String,
      rating: Number,          // 1-5
      author: String,
      date: Date
    }
  ],
  
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔐 Security & Rate Limiting

### Rate Limits

```javascript
// Quality analysis (expensive)
POST /api/quality/analyze/:productId
Rate: 3 requests/minute per IP

// Batch analysis (very expensive)
POST /api/quality/batch-analyze
Rate: 1 request/5 minutes per IP

// Read operations (cheap)
GET /api/quality/report/:productId
Rate: 100 requests/minute per IP
```

### API Key Management

```javascript
// Environment variables
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

// Never expose in responses
// Never commit to Git
// Rotate regularly
```

---

## 📊 Performance Optimization

### 1. Caching Strategy

```javascript
// Check if already analyzed recently
const report = await getQualityReport(productId);
if (report && isRecent(report.lastAnalyzedAt, 24 * 60 * 60 * 1000)) {
  return report; // Use cached result
}

// Otherwise, analyze
const result = await analyzeProduct(productId);
```

### 2. Batch Processing

```javascript
// Process in batches to avoid rate limits
const batchSize = 3;
for (let i = 0; i < productIds.length; i += batchSize) {
  const batch = productIds.slice(i, i + batchSize);
  await Promise.all(batch.map(id => analyzeProduct(id)));
  await sleep(1000); // Delay between batches
}
```

### 3. Database Indexes

```javascript
// Optimize queries
productSchema.index({ 'qualityAnalysis.overallScore': -1 });
productSchema.index({ 'qualityAnalysis.lastAnalyzedAt': -1 });
productSchema.index({ category: 1, 'qualityAnalysis.overallScore': -1 });
```

---

## 🚀 Scalability

### Horizontal Scaling

```
┌─────────────┐
│ Load        │
│ Balancer    │
└──────┬──────┘
       │
   ┌───┴───┐
   │       │
   ▼       ▼
┌─────┐ ┌─────┐
│API  │ │API  │
│Node1│ │Node2│
└──┬──┘ └──┬──┘
   │       │
   └───┬───┘
       ▼
┌─────────────┐
│  MongoDB    │
│  Cluster    │
└─────────────┘
```

### Queue System (Future)

```
┌─────────┐
│ Client  │
└────┬────┘
     │ POST /api/quality/analyze
     ▼
┌─────────────┐
│ API Server  │
└────┬────────┘
     │ Push to queue
     ▼
┌─────────────┐
│ Redis Queue │
└────┬────────┘
     │
     ▼
┌─────────────┐
│ Worker 1    │
│ Worker 2    │
│ Worker 3    │
└────┬────────┘
     │ Process
     ▼
┌─────────────┐
│ MongoDB     │
└─────────────┘
```

---

## 📈 Monitoring & Logging

### Key Metrics

```javascript
// Track these metrics
{
  totalAnalyses: Number,
  successRate: Percentage,
  averageResponseTime: Milliseconds,
  apiCosts: {
    openai: Dollars,
    anthropic: Dollars
  },
  errorRate: Percentage,
  cacheHitRate: Percentage
}
```

### Logging

```javascript
// Log important events
logger.info('Analyzing product:', productId);
logger.info('Vision provider:', visionProvider);
logger.info('Analysis completed:', { score, grade });
logger.error('Analysis failed:', error.message);
```

---

## 🔄 Error Handling

### Retry Strategy

```javascript
async function analyzeWithRetry(productId, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await analyzeProduct(productId);
    } catch (error) {
      if (error.message.includes('rate limit')) {
        await sleep(60000); // Wait 1 minute
        continue;
      }
      throw error;
    }
  }
  throw new Error('Max retries exceeded');
}
```

### Fallback Strategy

```javascript
async function analyzeWithFallback(productId) {
  try {
    // Try primary provider
    return await analyzeWithGPT(productId);
  } catch (error) {
    logger.warn('GPT failed, trying Claude:', error.message);
    // Fallback to secondary provider
    return await analyzeWithClaude(productId);
  }
}
```

---

## 🎯 Future Enhancements

### Phase 2
- [ ] WebSocket for real-time updates
- [ ] Redis caching layer
- [ ] Bull queue for background jobs
- [ ] Prometheus metrics
- [ ] Grafana dashboards

### Phase 3
- [ ] Multi-region deployment
- [ ] CDN for images
- [ ] GraphQL API
- [ ] gRPC for internal services
- [ ] Kubernetes orchestration

---

**Architecture designed for scale, performance, and reliability! 🏗️✨**