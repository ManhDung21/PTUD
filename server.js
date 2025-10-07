require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDatabase = require('./config/database');
const apiRoutes = require('./routes/api');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Initialize Express app
const app = express();

// Connect to Database
connectDatabase();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploaded images)
app.use('/uploads', express.static('uploads'));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api', apiRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'AI Product Description Generator API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      trends: '/api/trends',
      documentation: '/api/docs'
    }
  });
});

// Error Handlers
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log('');
  console.log('='.repeat(60));
  console.log('🚀 AI PRODUCT DESCRIPTION GENERATOR');
  console.log('='.repeat(60));
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✅ API URL: http://localhost:${PORT}`);
  console.log('='.repeat(60));
  console.log('');
  console.log('📚 Available Endpoints:');
  console.log('  - POST /api/products/process          - Process product with AI');
  console.log('  - POST /api/products/analyze-image    - Analyze image only');
  console.log('  - POST /api/products/generate-description - Generate description');
  console.log('  - GET  /api/products                  - Get all products');
  console.log('  - GET  /api/trends                    - Get trends');
  console.log('  - POST /api/trends/crawl/tiktok       - Crawl TikTok trends');
  console.log('  - POST /api/trends/crawl/facebook     - Crawl Facebook trends');
  console.log('  - GET  /api/health                    - Health check');
  console.log('='.repeat(60));
  console.log('');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('❌ Unhandled Rejection:', err.message);
  // Close server & exit process
  server.close(() => process.exit(1));
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Process terminated');
  });
});

module.exports = app;