/**
 * Test API Examples - Node.js
 * Chạy: node examples/test-api.js
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_BASE_URL = 'http://localhost:5000/api';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Test 1: Health Check
async function testHealthCheck() {
  log('\n📍 Test 1: Health Check', 'blue');
  try {
    const response = await axios.get(`${API_BASE_URL}/health`);
    log('✅ Success:', 'green');
    console.log(response.data);
    return true;
  } catch (error) {
    log('❌ Failed: ' + error.message, 'red');
    return false;
  }
}

// Test 2: Generate Description (without image)
async function testGenerateDescription() {
  log('\n📍 Test 2: Generate Description', 'blue');
  try {
    const response = await axios.post(`${API_BASE_URL}/products/generate-description`, {
      productName: 'Áo thun nam basic',
      category: 'Áo thun',
      brand: 'Local Brand',
      price: 199000,
      attributes: {
        color: ['Đen', 'Trắng'],
        size: ['M', 'L', 'XL'],
        material: 'Cotton'
      },
      trendKeywords: ['streetwear', 'minimalist']
    });
    
    log('✅ Success:', 'green');
    console.log('Title:', response.data.data.title);
    console.log('Short Description:', response.data.data.shortDescription);
    console.log('Quality Score:', response.data.data.quality.score);
    return response.data.data;
  } catch (error) {
    log('❌ Failed: ' + error.message, 'red');
    if (error.response) {
      console.log('Error details:', error.response.data);
    }
    return null;
  }
}

// Test 3: Analyze Image (if you have a test image)
async function testAnalyzeImage(imagePath) {
  log('\n📍 Test 3: Analyze Image', 'blue');
  
  if (!fs.existsSync(imagePath)) {
    log('⚠️  Skipped: Test image not found at ' + imagePath, 'yellow');
    return null;
  }

  try {
    const formData = new FormData();
    formData.append('image', fs.createReadStream(imagePath));

    const response = await axios.post(
      `${API_BASE_URL}/products/analyze-image`,
      formData,
      {
        headers: formData.getHeaders()
      }
    );
    
    log('✅ Success:', 'green');
    console.log('Category:', response.data.data.category);
    console.log('Colors:', response.data.data.attributes.colors);
    console.log('Confidence:', response.data.data.confidence);
    return response.data.data;
  } catch (error) {
    log('❌ Failed: ' + error.message, 'red');
    if (error.response) {
      console.log('Error details:', error.response.data);
    }
    return null;
  }
}

// Test 4: Full Process (if you have a test image)
async function testFullProcess(imagePath) {
  log('\n📍 Test 4: Full Process (Image + Description)', 'blue');
  
  if (!fs.existsSync(imagePath)) {
    log('⚠️  Skipped: Test image not found', 'yellow');
    return null;
  }

  try {
    const formData = new FormData();
    formData.append('image', fs.createReadStream(imagePath));
    formData.append('productName', 'Áo thun nam basic');
    formData.append('category', 'Áo thun');
    formData.append('brand', 'Local Brand');
    formData.append('price', '199000');
    formData.append('color', 'Đen,Trắng');
    formData.append('size', 'M,L,XL');
    formData.append('material', 'Cotton');
    formData.append('trendKeywords', 'streetwear,minimalist');

    const response = await axios.post(
      `${API_BASE_URL}/products/process`,
      formData,
      {
        headers: formData.getHeaders(),
        timeout: 60000 // 60 seconds
      }
    );
    
    log('✅ Success:', 'green');
    console.log('Product ID:', response.data.data.product._id);
    console.log('Title:', response.data.data.description.title);
    console.log('Quality Score:', response.data.data.description.quality.score);
    return response.data.data;
  } catch (error) {
    log('❌ Failed: ' + error.message, 'red');
    if (error.response) {
      console.log('Error details:', error.response.data);
    }
    return null;
  }
}

// Test 5: Get Products
async function testGetProducts() {
  log('\n📍 Test 5: Get Products', 'blue');
  try {
    const response = await axios.get(`${API_BASE_URL}/products?limit=5`);
    log('✅ Success:', 'green');
    console.log('Total products:', response.data.pagination.total);
    console.log('Products returned:', response.data.data.length);
    return response.data.data;
  } catch (error) {
    log('❌ Failed: ' + error.message, 'red');
    return null;
  }
}

// Test 6: Get Trends
async function testGetTrends() {
  log('\n📍 Test 6: Get Trends', 'blue');
  try {
    const response = await axios.get(`${API_BASE_URL}/trends?limit=5`);
    log('✅ Success:', 'green');
    console.log('Trends found:', response.data.data.length);
    if (response.data.data.length > 0) {
      const trend = response.data.data[0];
      console.log('Platform:', trend.platform);
      console.log('Top keywords:', trend.keywords.slice(0, 3).map(k => k.keyword));
    }
    return response.data.data;
  } catch (error) {
    log('❌ Failed: ' + error.message, 'red');
    return null;
  }
}

// Test 7: Crawl TikTok (background task)
async function testCrawlTikTok() {
  log('\n📍 Test 7: Crawl TikTok Trends', 'blue');
  try {
    const response = await axios.post(`${API_BASE_URL}/trends/crawl/tiktok`, {
      category: 'fashion'
    });
    log('✅ Success:', 'green');
    console.log(response.data.message);
    return true;
  } catch (error) {
    log('❌ Failed: ' + error.message, 'red');
    return false;
  }
}

// Main test runner
async function runAllTests() {
  log('='.repeat(60), 'blue');
  log('🧪 RUNNING API TESTS', 'blue');
  log('='.repeat(60), 'blue');

  const results = {
    passed: 0,
    failed: 0,
    skipped: 0
  };

  // Test image path (change this to your test image)
  const testImagePath = path.join(__dirname, '../test-image.jpg');

  // Run tests
  const tests = [
    { name: 'Health Check', fn: () => testHealthCheck() },
    { name: 'Generate Description', fn: () => testGenerateDescription() },
    { name: 'Analyze Image', fn: () => testAnalyzeImage(testImagePath) },
    { name: 'Full Process', fn: () => testFullProcess(testImagePath) },
    { name: 'Get Products', fn: () => testGetProducts() },
    { name: 'Get Trends', fn: () => testGetTrends() },
    { name: 'Crawl TikTok', fn: () => testCrawlTikTok() }
  ];

  for (const test of tests) {
    try {
      const result = await test.fn();
      if (result === null) {
        results.skipped++;
      } else if (result) {
        results.passed++;
      } else {
        results.failed++;
      }
    } catch (error) {
      results.failed++;
      log(`❌ Test "${test.name}" threw error: ${error.message}`, 'red');
    }
    
    // Delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Summary
  log('\n' + '='.repeat(60), 'blue');
  log('📊 TEST SUMMARY', 'blue');
  log('='.repeat(60), 'blue');
  log(`✅ Passed: ${results.passed}`, 'green');
  log(`❌ Failed: ${results.failed}`, 'red');
  log(`⚠️  Skipped: ${results.skipped}`, 'yellow');
  log('='.repeat(60), 'blue');

  if (results.failed === 0) {
    log('\n🎉 All tests passed!', 'green');
  } else {
    log('\n⚠️  Some tests failed. Check the output above.', 'yellow');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(error => {
    log('Fatal error: ' + error.message, 'red');
    process.exit(1);
  });
}

module.exports = {
  testHealthCheck,
  testGenerateDescription,
  testAnalyzeImage,
  testFullProcess,
  testGetProducts,
  testGetTrends,
  testCrawlTikTok
};