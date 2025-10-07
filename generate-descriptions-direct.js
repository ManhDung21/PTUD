/**
 * Generate Product Descriptions Directly (Bypass API)
 * Chạy: node generate-descriptions-direct.js
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');

// Import AI service directly
const aiService = require('./services/aiService');

// Load sample products from JSON file
let sampleProducts;
try {
  const sampleData = fs.readFileSync(path.join(__dirname, 'sample-products.json'), 'utf8');
  sampleProducts = JSON.parse(sampleData);
  console.log(`✅ Loaded ${sampleProducts.length} products from sample-products.json`);
} catch (error) {
  console.error('❌ Failed to load sample-products.json:', error.message);
  console.log('🔄 Falling back to built-in sample products...');

  // Fallback to hardcoded samples if JSON file doesn't exist
  sampleProducts = [
    {
      name: 'Áo thun nam cổ tròn basic',
      category: 'Áo thun',
      brand: 'Coolmate',
      price: 199000,
      attributes: {
        color: ['Đen', 'Trắng', 'Xám', 'Navy'],
        size: ['S', 'M', 'L', 'XL', 'XXL'],
        material: 'Cotton 100%',
        style: 'Basic',
        pattern: 'Trơn',
        season: 'Cả năm'
      }
    }
  ];
}

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Get relevant trend keywords based on category
function getTrendKeywords(category) {
  const trends = {
    'Áo thun': ['streetwear', 'minimalist', 'oversize', 'vintage'],
    'Áo sơ mi': ['office', 'formal', 'casual', 'business'],
    'Áo khoác': ['bomber', 'cardigan', 'oversize', 'streetwear'],
    'Quần jean': ['denim', 'slimfit', 'vintage', 'highwaist'],
    'Quần short': ['athleisure', 'summer', 'sporty', 'casual'],
    'Váy': ['bohemian', 'maxi', 'flowy', 'summer'],
    'Đầm': ['elegant', 'party', 'office', 'cocktail'],
    'Giày thể thao': ['sneakers', 'running', 'lifestyle', 'retro'],
    'Giày da': ['oxford', 'formal', 'classic', 'elegant'],
    'Giày cao gót': ['stiletto', 'party', 'office', 'elegant'],
    'Túi xách': ['minimalist', 'luxury', 'crossbody', 'tote'],
    'Ví': ['minimalist', 'leather', 'compact', 'classic'],
    'Mũ': ['baseball', 'bucket', 'streetwear', 'casual'],
    'Khăn': ['scarf', 'winter', 'cozy', 'accessory'],
    'Thắt lưng': ['leather', 'minimalist', 'classic', 'casual'],
    'Dép': ['flipflops', 'casual', 'summer', 'comfort'],
    'Sandal': ['flat', 'casual', 'summer', 'comfort'],
    'Khác': ['accessory', 'lifestyle', 'modern', 'practical']
  };

  return trends[category] || ['modern', 'stylish', 'quality'];
}

// Generate description for a single product
async function generateDescription(product, index) {
  try {
    log(`\n📝 Generating description ${index + 1}/${sampleProducts.length}: ${product.name}`, 'blue');

    const result = await aiService.generateDescriptionOnly({
      productName: product.name,
      category: product.category,
      brand: product.brand,
      price: product.price,
      attributes: product.attributes,
      imageAnalysis: '',
      trendKeywords: getTrendKeywords(product.category),
      language: 'vi'
    });

    if (result.success) {
      log('✅ Success!', 'green');
      return {
        product: product,
        description: result.data,
        success: true
      };
    } else {
      log('❌ AI Service failed', 'red');
      return {
        product: product,
        error: result.error || 'AI service failed',
        success: false
      };
    }
  } catch (error) {
    log(`❌ Failed to generate description for "${product.name}": ${error.message}`, 'red');
    return {
      product: product,
      error: error.message,
      success: false
    };
  }
}

// Save results to file
function saveResults(results) {
  const outputDir = path.join(__dirname, 'generated-descriptions');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `descriptions-direct-${timestamp}.json`;
  const filepath = path.join(outputDir, filename);

  fs.writeFileSync(filepath, JSON.stringify(results, null, 2));
  log(`\n💾 Results saved to: ${filepath}`, 'green');

  return filepath;
}

// Main function
async function generateAllDescriptions() {
  log('🚀 STARTING DIRECT DESCRIPTION GENERATION', 'magenta');
  log('='.repeat(60), 'magenta');
  log('📦 Using AI service directly (bypassing API)', 'blue');
  log(`📦 Loaded ${sampleProducts.length} sample products`, 'blue');

  const results = [];
  let successCount = 0;
  let failCount = 0;

  // Process products sequentially to avoid overwhelming the AI service
  for (let i = 0; i < sampleProducts.length; i++) {
    const result = await generateDescription(sampleProducts[i], i);

    results.push(result);
    if (result.success) {
      successCount++;
    } else {
      failCount++;
    }

    // Delay between requests to avoid rate limiting
    if (i < sampleProducts.length - 1) {
      log('⏳ Waiting 3 seconds before next product...', 'yellow');
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }

  // Summary
  log('\n' + '='.repeat(60), 'magenta');
  log('📊 GENERATION SUMMARY', 'magenta');
  log('='.repeat(60), 'magenta');
  log(`✅ Successful: ${successCount}`, 'green');
  log(`❌ Failed: ${failCount}`, 'red');
  log(`📊 Success Rate: ${((successCount / sampleProducts.length) * 100).toFixed(1)}%`, successCount > failCount ? 'green' : 'red');

  // Save results
  const outputFile = saveResults(results);

  // Show sample results
  if (successCount > 0) {
    log('\n🎯 SAMPLE GENERATED DESCRIPTIONS:', 'blue');
    log('-'.repeat(40), 'blue');

    const successfulResults = results.filter(r => r.success);
    const sampleResults = successfulResults.slice(0, 3); // Show first 3

    sampleResults.forEach((result, index) => {
      console.log(`\n${index + 1}. ${result.product.name}`);
      console.log(`   Title: ${result.description.title}`);
      console.log(`   Description: ${result.description.shortDescription.substring(0, 100)}...`);
      console.log(`   Quality Score: ${result.description.quality?.score || 'N/A'}`);
    });
  }

  log('\n🎉 Direct description generation completed!', 'green');
  log(`📂 Check the generated-descriptions folder for full results`, 'blue');

  // Provide next steps
  log('\n📋 NEXT STEPS:', 'yellow');
  log('1. Review generated descriptions in the output file', 'yellow');
  log('2. Add more products to sampleProducts array for more data', 'yellow');
  log('3. Use results to train/improve AI model', 'yellow');
  log('4. Set up MongoDB to use full API functionality', 'yellow');
}

// Run if executed directly
if (require.main === module) {
  generateAllDescriptions().catch(error => {
    log('💥 Fatal error: ' + error.message, 'red');
    console.error(error);
    process.exit(1);
  });
}

module.exports = { generateAllDescriptions, sampleProducts };