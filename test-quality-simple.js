/**
 * 🧪 SIMPLE QUALITY ANALYZER TEST
 * Test cơ bản để kiểm tra Quality Analyzer hoạt động
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Import services
const qualityAnalyzerService = require('./services/qualityAnalyzerService');
const Product = require('./models/Product');

// Colors for console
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

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    log('✅ Connected to MongoDB', 'green');
  } catch (error) {
    log(`❌ MongoDB connection failed: ${error.message}`, 'red');
    process.exit(1);
  }
}

async function createTestProduct() {
  log('\n📦 Creating test product...', 'cyan');
  
  const testProduct = new Product({
    name: 'Áo Thun Nam Cotton Premium',
    category: 'Thời trang nam',
    price: 299000,
    description: 'Áo thun nam chất liệu cotton 100% cao cấp, form regular fit thoải mái. Thiết kế basic dễ phối đồ, đường may tỉ mỉ, bền đẹp. Màu sắc không phai sau nhiều lần giặt.',
    images: [
      {
        url: 'https://salt.tikicdn.com/cache/750x750/ts/product/7e/20/d8/f5e5d3e3c5e5d3e3c5e5d3e3c5e5d3e3.jpg',
        isPrimary: true
      }
    ],
    reviews: [
      {
        text: 'Áo đẹp, chất vải mềm mại, mặc rất thoải mái. Giao hàng nhanh.',
        rating: 5,
        author: 'Nguyễn Văn A',
        date: new Date('2024-01-15')
      },
      {
        text: 'Áo ổn nhưng màu hơi khác ảnh một chút. Vẫn ok.',
        rating: 4,
        author: 'Trần Thị B',
        date: new Date('2024-01-20')
      },
      {
        text: 'Chất lượng tốt, giá hợp lý. Sẽ mua thêm.',
        rating: 5,
        author: 'Lê Văn C',
        date: new Date('2024-01-25')
      }
    ]
  });

  await testProduct.save();
  log(`✅ Test product created: ${testProduct._id}`, 'green');
  return testProduct;
}

async function testQualityAnalyzer(productId) {
  log('\n🔍 Starting Quality Analysis...', 'cyan');
  log('⏳ This may take 10-30 seconds...', 'yellow');
  
  const startTime = Date.now();
  
  try {
    const result = await qualityAnalyzerService.analyzeProduct(productId, {
      includeImageAnalysis: true,
      includeDescriptionComparison: true,
      includeReviewAnalysis: true
    });
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    log(`\n✅ Analysis completed in ${duration}s`, 'green');
    log('\n📊 RESULTS:', 'cyan');
    log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'cyan');
    
    // Overall Score
    log(`\n🎯 Overall Score: ${result.overallScore}/100`, 'yellow');
    log(`📈 Quality Grade: ${result.qualityGrade}`, 'yellow');
    log(`🔒 Trust Score: ${result.trustScore}/100`, 'yellow');
    
    // Summary
    log(`\n📝 Summary:`, 'blue');
    log(result.summary, 'reset');
    
    // Strengths
    if (result.strengths && result.strengths.length > 0) {
      log(`\n✨ Strengths:`, 'green');
      result.strengths.forEach((s, i) => {
        log(`  ${i + 1}. ${s}`, 'green');
      });
    }
    
    // Weaknesses
    if (result.weaknesses && result.weaknesses.length > 0) {
      log(`\n⚠️  Weaknesses:`, 'yellow');
      result.weaknesses.forEach((w, i) => {
        log(`  ${i + 1}. ${w}`, 'yellow');
      });
    }
    
    // Risks
    if (result.risks && result.risks.length > 0) {
      log(`\n🚨 Risks:`, 'red');
      result.risks.forEach((r, i) => {
        log(`  ${i + 1}. ${r}`, 'red');
      });
    }
    
    // Recommendations
    if (result.recommendations && result.recommendations.length > 0) {
      log(`\n💡 Recommendations:`, 'cyan');
      result.recommendations.forEach((r, i) => {
        log(`  ${i + 1}. ${r}`, 'cyan');
      });
    }
    
    log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'cyan');
    
    return result;
    
  } catch (error) {
    log(`\n❌ Analysis failed: ${error.message}`, 'red');
    
    if (error.message.includes('API key')) {
      log('\n💡 TIP: You need to set API keys in .env file:', 'yellow');
      log('   OPENAI_API_KEY=sk-...', 'yellow');
      log('   or', 'yellow');
      log('   ANTHROPIC_API_KEY=sk-ant-...', 'yellow');
    }
    
    throw error;
  }
}

async function testGetReport(productId) {
  log('\n📄 Testing Get Report...', 'cyan');
  
  try {
    const report = await qualityAnalyzerService.getQualityReport(productId);
    
    if (report) {
      log('✅ Report retrieved successfully', 'green');
      log(`   Last analyzed: ${report.lastAnalyzedAt}`, 'reset');
      log(`   Score: ${report.overallScore}/100`, 'reset');
      log(`   Grade: ${report.qualityGrade}`, 'reset');
    } else {
      log('⚠️  No report found', 'yellow');
    }
    
    return report;
    
  } catch (error) {
    log(`❌ Get report failed: ${error.message}`, 'red');
    throw error;
  }
}

async function cleanup(productId) {
  log('\n🧹 Cleaning up test data...', 'cyan');
  
  try {
    await Product.findByIdAndDelete(productId);
    log('✅ Test product deleted', 'green');
  } catch (error) {
    log(`⚠️  Cleanup failed: ${error.message}`, 'yellow');
  }
}

async function main() {
  log('╔════════════════════════════════════════════╗', 'cyan');
  log('║   🧪 QUALITY ANALYZER - SIMPLE TEST       ║', 'cyan');
  log('╚════════════════════════════════════════════╝', 'cyan');
  
  let productId;
  
  try {
    // 1. Connect to DB
    await connectDB();
    
    // 2. Create test product
    const product = await createTestProduct();
    productId = product._id;
    
    // 3. Test quality analyzer
    await testQualityAnalyzer(productId);
    
    // 4. Test get report
    await testGetReport(productId);
    
    // 5. Cleanup
    await cleanup(productId);
    
    log('\n✅ All tests passed!', 'green');
    log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n', 'cyan');
    
  } catch (error) {
    log(`\n❌ Test failed: ${error.message}`, 'red');
    
    // Cleanup on error
    if (productId) {
      await cleanup(productId);
    }
    
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    log('👋 Disconnected from MongoDB\n', 'cyan');
  }
}

// Run tests
main();