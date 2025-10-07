/**
 * Test script for Quality Analyzer API
 * Run: node test-quality-analyzer.js
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const API_URL = 'http://localhost:5000/api';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'cyan');
  console.log('='.repeat(60) + '\n');
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Test 1: Check service info
async function testServiceInfo() {
  logSection('TEST 1: Check Quality Analyzer Service Info');
  
  try {
    const response = await axios.get(`${API_URL}/quality/info`);
    
    log('✓ Service info retrieved successfully', 'green');
    console.log(JSON.stringify(response.data, null, 2));
    
    return response.data.data;
  } catch (error) {
    log('✗ Failed to get service info', 'red');
    console.error(error.response?.data || error.message);
    throw error;
  }
}

// Test 2: Create a test product
async function testCreateProduct() {
  logSection('TEST 2: Create Test Product');
  
  try {
    const productData = {
      name: 'Áo thun cotton cao cấp',
      category: 'Áo thun',
      price: 250000,
      description: 'Áo thun cotton 100%, màu trắng, thiết kế basic, phù hợp mọi lứa tuổi. Chất liệu mềm mại, thoáng mát.',
      attributes: {
        color: ['Trắng'],
        size: ['M', 'L', 'XL'],
        material: 'Cotton 100%',
        style: 'Basic',
        season: 'Cả năm'
      },
      images: [
        {
          url: 'https://example.com/image1.jpg',
          isPrimary: true
        }
      ],
      reviews: [
        {
          text: 'Áo rất đẹp, chất lượng tốt, đúng như mô tả',
          rating: 5,
          author: 'Nguyễn Văn A'
        },
        {
          text: 'Chất liệu mềm mại, thoải mái khi mặc',
          rating: 5,
          author: 'Trần Thị B'
        },
        {
          text: 'Màu sắc hơi khác ảnh một chút nhưng vẫn đẹp',
          rating: 4,
          author: 'Lê Văn C'
        }
      ]
    };

    const response = await axios.post(`${API_URL}/products`, productData);
    
    log('✓ Product created successfully', 'green');
    log(`Product ID: ${response.data.data._id}`, 'yellow');
    
    return response.data.data;
  } catch (error) {
    log('✗ Failed to create product', 'red');
    console.error(error.response?.data || error.message);
    throw error;
  }
}

// Test 3: Analyze product quality
async function testAnalyzeQuality(productId) {
  logSection('TEST 3: Analyze Product Quality');
  
  try {
    log('Analyzing product... (this may take 10-30 seconds)', 'yellow');
    
    const response = await axios.post(`${API_URL}/quality/analyze/${productId}`, {
      includeImageAnalysis: true,
      includeDescriptionComparison: true,
      includeReviewAnalysis: true,
      includeMultiImageAnalysis: false
    });
    
    log('✓ Quality analysis completed', 'green');
    
    const assessment = response.data.data.finalAssessment;
    console.log('\n--- Final Assessment ---');
    log(`Overall Score: ${assessment.overallScore}/100`, 'cyan');
    log(`Quality Grade: ${assessment.qualityGrade}`, 'cyan');
    log(`Trust Score: ${assessment.trustScore}/100`, 'cyan');
    log(`\nSummary: ${assessment.summary}`, 'blue');
    
    if (assessment.strengths.length > 0) {
      log('\nStrengths:', 'green');
      assessment.strengths.forEach(s => console.log(`  • ${s}`));
    }
    
    if (assessment.weaknesses.length > 0) {
      log('\nWeaknesses:', 'red');
      assessment.weaknesses.forEach(w => console.log(`  • ${w}`));
    }
    
    if (assessment.recommendations.length > 0) {
      log('\nRecommendations:', 'yellow');
      assessment.recommendations.forEach(r => console.log(`  • ${r}`));
    }
    
    return response.data.data;
  } catch (error) {
    log('✗ Quality analysis failed', 'red');
    console.error(error.response?.data || error.message);
    throw error;
  }
}

// Test 4: Get quality report
async function testGetReport(productId) {
  logSection('TEST 4: Get Quality Report');
  
  try {
    const response = await axios.get(`${API_URL}/quality/report/${productId}`);
    
    log('✓ Quality report retrieved', 'green');
    console.log(JSON.stringify(response.data.data.analysis, null, 2));
    
    return response.data.data;
  } catch (error) {
    log('✗ Failed to get quality report', 'red');
    console.error(error.response?.data || error.message);
    throw error;
  }
}

// Test 5: Create multiple products and compare
async function testCompareProducts() {
  logSection('TEST 5: Compare Multiple Products');
  
  try {
    log('Creating test products...', 'yellow');
    
    const products = [];
    
    // Create 3 test products
    for (let i = 1; i <= 3; i++) {
      const product = await axios.post(`${API_URL}/products`, {
        name: `Test Product ${i}`,
        category: 'Áo thun',
        price: 100000 + (i * 50000),
        description: `Test product ${i} description`,
        images: [{ url: `https://example.com/image${i}.jpg`, isPrimary: true }],
        reviews: [
          { text: 'Good product', rating: i + 2, author: 'Test User' }
        ]
      });
      
      products.push(product.data.data);
      log(`✓ Created product ${i}`, 'green');
    }
    
    log('\nAnalyzing products...', 'yellow');
    
    // Batch analyze
    const productIds = products.map(p => p._id);
    await axios.post(`${API_URL}/quality/batch-analyze`, {
      productIds,
      concurrency: 2,
      includeImageAnalysis: true,
      includeReviewAnalysis: true
    });
    
    log('✓ Batch analysis completed', 'green');
    
    // Wait a bit for analysis to complete
    await sleep(2000);
    
    // Compare products
    log('\nComparing products...', 'yellow');
    const comparison = await axios.post(`${API_URL}/quality/compare`, {
      productIds
    });
    
    log('✓ Comparison completed', 'green');
    
    console.log('\n--- Comparison Results ---');
    console.log(`Total Products: ${comparison.data.data.totalProducts}`);
    console.log(`Average Score: ${comparison.data.data.averageScore.toFixed(2)}`);
    console.log('\nBest Product:');
    console.log(`  Name: ${comparison.data.data.bestProduct.productName}`);
    console.log(`  Score: ${comparison.data.data.bestProduct.overallScore}`);
    console.log('\nWorst Product:');
    console.log(`  Name: ${comparison.data.data.worstProduct.productName}`);
    console.log(`  Score: ${comparison.data.data.worstProduct.overallScore}`);
    
    return { products, comparison: comparison.data.data };
  } catch (error) {
    log('✗ Comparison test failed', 'red');
    console.error(error.response?.data || error.message);
    throw error;
  }
}

// Test 6: Get statistics
async function testGetStatistics() {
  logSection('TEST 6: Get Quality Statistics');
  
  try {
    const response = await axios.get(`${API_URL}/quality/statistics`);
    
    log('✓ Statistics retrieved', 'green');
    
    const stats = response.data.data;
    console.log('\n--- Statistics ---');
    console.log(`Total Products Analyzed: ${stats.totalProducts}`);
    console.log(`\nQuality Scores:`);
    console.log(`  Average: ${stats.qualityScores.average.toFixed(2)}`);
    console.log(`  Min: ${stats.qualityScores.min}`);
    console.log(`  Max: ${stats.qualityScores.max}`);
    console.log(`  Median: ${stats.qualityScores.median}`);
    
    if (stats.gradeDistribution) {
      console.log('\nGrade Distribution:');
      Object.entries(stats.gradeDistribution).forEach(([grade, count]) => {
        console.log(`  ${grade}: ${count}`);
      });
    }
    
    return stats;
  } catch (error) {
    log('✗ Failed to get statistics', 'red');
    console.error(error.response?.data || error.message);
    throw error;
  }
}

// Test 7: Delete quality report
async function testDeleteReport(productId) {
  logSection('TEST 7: Delete Quality Report');
  
  try {
    const response = await axios.delete(`${API_URL}/quality/report/${productId}`);
    
    log('✓ Quality report deleted', 'green');
    console.log(response.data);
    
    return response.data;
  } catch (error) {
    log('✗ Failed to delete quality report', 'red');
    console.error(error.response?.data || error.message);
    throw error;
  }
}

// Main test runner
async function runAllTests() {
  log('\n🚀 Starting Quality Analyzer API Tests\n', 'cyan');
  
  let testProduct = null;
  
  try {
    // Test 1: Service info
    await testServiceInfo();
    await sleep(1000);
    
    // Test 2: Create product
    testProduct = await testCreateProduct();
    await sleep(1000);
    
    // Test 3: Analyze quality
    await testAnalyzeQuality(testProduct._id);
    await sleep(1000);
    
    // Test 4: Get report
    await testGetReport(testProduct._id);
    await sleep(1000);
    
    // Test 5: Compare products
    await testCompareProducts();
    await sleep(1000);
    
    // Test 6: Statistics
    await testGetStatistics();
    await sleep(1000);
    
    // Test 7: Delete report
    await testDeleteReport(testProduct._id);
    
    logSection('✅ ALL TESTS PASSED');
    log('Quality Analyzer is working correctly!', 'green');
    
  } catch (error) {
    logSection('❌ TESTS FAILED');
    log('Some tests failed. Check the errors above.', 'red');
    process.exit(1);
  }
}

// Run tests
if (require.main === module) {
  runAllTests().catch(error => {
    console.error('Test runner error:', error);
    process.exit(1);
  });
}

module.exports = {
  testServiceInfo,
  testCreateProduct,
  testAnalyzeQuality,
  testGetReport,
  testCompareProducts,
  testGetStatistics,
  testDeleteReport
};