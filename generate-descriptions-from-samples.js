/**
 * Generate Product Descriptions from Sample Data
 * Chạy: node generate-descriptions-from-samples.js
 */

const fs = require('fs');
const path = require('path');
const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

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

// Load sample products
function loadSampleProducts() {
  try {
    const data = fs.readFileSync(path.join(__dirname, 'sample-products.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    log('❌ Error loading sample products:', 'red');
    console.error(error.message);
    process.exit(1);
  }
}

// Generate description for a single product
async function generateDescription(product, index) {
  try {
    log(`\n📝 Generating description ${index + 1}/${totalProducts}: ${product.name}`, 'blue');

    const response = await axios.post(`${API_BASE_URL}/products/generate-description`, {
      productName: product.name,
      category: product.category,
      brand: product.brand,
      price: product.price,
      attributes: product.attributes,
      trendKeywords: getTrendKeywords(product.category)
    });

    if (response.data.success) {
      log('✅ Success!', 'green');
      console.log('📋 Title:', response.data.data.title);
      console.log('📄 Short Description:', response.data.data.shortDescription);
      console.log('⭐ Quality Score:', response.data.data.quality.score);

      return {
        product: product,
        description: response.data.data,
        success: true
      };
    } else {
      log('❌ API returned error', 'red');
      return {
        product: product,
        error: response.data.message,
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

// Save results to file
function saveResults(results) {
  const outputDir = path.join(__dirname, 'generated-descriptions');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `descriptions-${timestamp}.json`;
  const filepath = path.join(outputDir, filename);

  fs.writeFileSync(filepath, JSON.stringify(results, null, 2));
  log(`\n💾 Results saved to: ${filepath}`, 'green');

  return filepath;
}

// Main function
async function generateAllDescriptions() {
  log('🚀 STARTING BATCH DESCRIPTION GENERATION', 'magenta');
  log('='.repeat(60), 'magenta');

  // Check if server is running
  try {
    await axios.get(`${API_BASE_URL}/health`);
    log('✅ API server is running', 'green');
  } catch (error) {
    log('❌ API server is not running. Please start the server first:', 'red');
    log('   npm start', 'yellow');
    process.exit(1);
  }

  // Load products
  const products = loadSampleProducts();
  global.totalProducts = products.length;
  log(`📦 Loaded ${products.length} sample products`, 'blue');

  const results = [];
  let successCount = 0;
  let failCount = 0;

  // Process products in batches to avoid overwhelming the server
  const batchSize = 5; // Process 5 products at a time
  for (let i = 0; i < products.length; i += batchSize) {
    const batch = products.slice(i, i + batchSize);
    log(`\n🔄 Processing batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(products.length/batchSize)}`, 'yellow');

    // Process batch concurrently
    const batchPromises = batch.map((product, batchIndex) =>
      generateDescription(product, i + batchIndex)
    );

    const batchResults = await Promise.all(batchPromises);

    batchResults.forEach(result => {
      results.push(result);
      if (result.success) {
        successCount++;
      } else {
        failCount++;
      }
    });

    // Delay between batches to avoid rate limiting
    if (i + batchSize < products.length) {
      log('⏳ Waiting 2 seconds before next batch...', 'yellow');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  // Summary
  log('\n' + '='.repeat(60), 'magenta');
  log('📊 GENERATION SUMMARY', 'magenta');
  log('='.repeat(60), 'magenta');
  log(`✅ Successful: ${successCount}`, 'green');
  log(`❌ Failed: ${failCount}`, 'red');
  log(`📊 Success Rate: ${((successCount / products.length) * 100).toFixed(1)}%`, successCount > failCount ? 'green' : 'red');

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
      console.log(`   Quality: ${result.description.quality.score}/100`);
    });
  }

  log('\n🎉 Description generation completed!', 'green');
  log(`📂 Check the generated-descriptions folder for full results`, 'blue');
}

// Run if executed directly
if (require.main === module) {
  generateAllDescriptions().catch(error => {
    log('💥 Fatal error: ' + error.message, 'red');
    process.exit(1);
  });
}

module.exports = { generateAllDescriptions };