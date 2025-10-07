/**
 * 🎬 QUALITY ANALYZER DEMO
 * Demo script để xem cách Quality Analyzer hoạt động
 * KHÔNG CẦN API KEY - chỉ demo với dữ liệu mẫu
 */

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function printHeader(title) {
  log('\n╔════════════════════════════════════════════════════════════╗', 'cyan');
  log(`║  ${title.padEnd(56)}  ║`, 'cyan');
  log('╚════════════════════════════════════════════════════════════╝', 'cyan');
}

function printSection(title) {
  log(`\n${'━'.repeat(60)}`, 'cyan');
  log(`  ${title}`, 'yellow');
  log('━'.repeat(60), 'cyan');
}

// Mock data - Kết quả phân tích mẫu
const mockAnalysisResults = {
  goodProduct: {
    overallScore: 87,
    qualityGrade: 'A',
    trustScore: 92,
    summary: 'Sản phẩm có chất lượng tốt với đánh giá tích cực từ khách hàng. Hình ảnh và mô tả khá trung thực. Một số điểm nhỏ cần cải thiện về màu sắc.',
    strengths: [
      'Chất liệu cotton 100% cao cấp, mềm mại',
      'Đường may tỉ mỉ, chắc chắn',
      'Form dáng chuẩn, dễ phối đồ',
      'Đánh giá khách hàng rất tích cực (4.5/5)',
      'Giá cả hợp lý so với chất lượng'
    ],
    weaknesses: [
      'Màu sắc trong ảnh hơi khác thực tế',
      'Thiếu thông tin về hướng dẫn bảo quản',
      'Chưa có size chart chi tiết'
    ],
    risks: [],
    recommendations: [
      'Thêm ảnh thực tế từ khách hàng để tăng độ tin cậy',
      'Bổ sung hướng dẫn bảo quản và giặt ủi',
      'Cập nhật bảng size chi tiết hơn',
      'Chụp ảnh với ánh sáng tự nhiên để màu sắc chính xác hơn'
    ],
    imageQuality: {
      materialQuality: {
        score: 85,
        assessment: 'Chất liệu cotton cao cấp, bề mặt mịn màng',
        details: 'Vải cotton 100% với độ dày vừa phải, thoáng mát'
      },
      craftsmanship: {
        score: 90,
        assessment: 'Đường may tỉ mỉ, hoàn thiện tốt',
        details: 'Đường chỉ đều, không có chỉ thừa, cổ áo và tay áo được hoàn thiện cẩn thận'
      },
      colorDesign: {
        score: 80,
        assessment: 'Thiết kế basic, màu sắc đẹp',
        details: 'Màu trắng tinh khiết, form regular fit phù hợp đa số người'
      }
    },
    descriptionMatch: {
      matchScore: 92,
      discrepancies: [
        {
          aspect: 'Màu sắc',
          severity: 'low',
          description: 'Màu trong ảnh hơi sáng hơn mô tả một chút'
        }
      ],
      misleadingRisk: 'low',
      trustScore: 92
    },
    reviewSentiment: {
      overallSentiment: 'positive',
      sentimentScore: 88,
      distribution: {
        positive: 85,
        neutral: 10,
        negative: 5
      },
      topIssues: [
        { issue: 'Màu sắc khác ảnh', frequency: 2 }
      ],
      topPraises: [
        { praise: 'Chất vải mềm mại', frequency: 8 },
        { praise: 'Mặc thoải mái', frequency: 7 },
        { praise: 'Giá hợp lý', frequency: 5 }
      ]
    }
  },
  
  badProduct: {
    overallScore: 42,
    qualityGrade: 'F',
    trustScore: 35,
    summary: 'Sản phẩm có nhiều vấn đề nghiêm trọng. Hình ảnh không khớp với mô tả, chất lượng kém, đánh giá tiêu cực từ khách hàng. Nguy cơ gian lận cao.',
    strengths: [
      'Giá rẻ'
    ],
    weaknesses: [
      'Chất liệu kém, không phải cotton như mô tả',
      'Đường may thô, nhiều chỉ thừa',
      'Màu sắc phai nhanh',
      'Form dáng không chuẩn',
      'Nhiều đánh giá tiêu cực'
    ],
    risks: [
      '🚨 CẢNH BÁO: Hình ảnh và mô tả không khớp với thực tế',
      '🚨 Nguy cơ gian lận cao - sản phẩm thực tế khác xa quảng cáo',
      '🚨 Chất liệu không đúng như cam kết',
      '⚠️ Có thể vi phạm luật bảo vệ người tiêu dùng'
    ],
    recommendations: [
      '❌ KHÔNG NÊN MUA sản phẩm này',
      '⚠️ Nếu là seller: Cần thay đổi hoàn toàn sản phẩm hoặc ngừng bán',
      '⚠️ Cập nhật hình ảnh và mô tả trung thực',
      '⚠️ Cải thiện chất lượng sản phẩm'
    ],
    imageQuality: {
      materialQuality: {
        score: 35,
        assessment: 'Chất liệu kém, không phải cotton',
        details: 'Vải polyester giá rẻ, bề mặt nhám, không thoáng khí'
      },
      craftsmanship: {
        score: 40,
        assessment: 'Đường may thô, hoàn thiện kém',
        details: 'Đường chỉ không đều, nhiều chỉ thừa, cổ áo và tay áo không cẩn thận'
      },
      colorDesign: {
        score: 50,
        assessment: 'Màu sắc không đẹp, thiết kế đơn giản',
        details: 'Màu không đều, form dáng không chuẩn'
      }
    },
    descriptionMatch: {
      matchScore: 35,
      discrepancies: [
        {
          aspect: 'Chất liệu',
          severity: 'high',
          description: 'Mô tả "cotton 100%" nhưng thực tế là polyester'
        },
        {
          aspect: 'Chất lượng',
          severity: 'high',
          description: 'Hình ảnh chỉnh sửa quá mức, không phản ánh thực tế'
        },
        {
          aspect: 'Màu sắc',
          severity: 'medium',
          description: 'Màu sắc trong ảnh khác hoàn toàn so với thực tế'
        }
      ],
      misleadingRisk: 'high',
      trustScore: 35
    },
    reviewSentiment: {
      overallSentiment: 'negative',
      sentimentScore: 32,
      distribution: {
        positive: 10,
        neutral: 15,
        negative: 75
      },
      topIssues: [
        { issue: 'Chất liệu kém, không phải cotton', frequency: 15 },
        { issue: 'Màu sắc khác hoàn toàn', frequency: 12 },
        { issue: 'Đường may thô, dễ rách', frequency: 10 },
        { issue: 'Phai màu sau 1 lần giặt', frequency: 8 }
      ],
      topPraises: [
        { praise: 'Giá rẻ', frequency: 3 }
      ]
    }
  }
};

function displayProductInfo(productName, category, price) {
  printSection('📦 THÔNG TIN SẢN PHẨM');
  log(`  Tên: ${productName}`, 'reset');
  log(`  Danh mục: ${category}`, 'reset');
  log(`  Giá: ${price.toLocaleString('vi-VN')}đ`, 'reset');
}

function displayAnalysisResults(results) {
  // Overall Scores
  printSection('🎯 ĐIỂM TỔNG QUAN');
  
  const scoreColor = results.overallScore >= 70 ? 'green' : results.overallScore >= 50 ? 'yellow' : 'red';
  log(`  Overall Score: ${results.overallScore}/100`, scoreColor);
  log(`  Quality Grade: ${results.qualityGrade}`, scoreColor);
  log(`  Trust Score: ${results.trustScore}/100`, scoreColor);
  
  // Summary
  printSection('📝 TÓM TẮT');
  log(`  ${results.summary}`, 'reset');
  
  // Image Quality
  printSection('🖼️  CHẤT LƯỢNG HÌNH ẢNH');
  log(`  Chất liệu (${results.imageQuality.materialQuality.score}/100):`, 'cyan');
  log(`    ${results.imageQuality.materialQuality.assessment}`, 'reset');
  log(`    ${results.imageQuality.materialQuality.details}`, 'reset');
  
  log(`\n  Tay nghề (${results.imageQuality.craftsmanship.score}/100):`, 'cyan');
  log(`    ${results.imageQuality.craftsmanship.assessment}`, 'reset');
  log(`    ${results.imageQuality.craftsmanship.details}`, 'reset');
  
  log(`\n  Màu sắc & Thiết kế (${results.imageQuality.colorDesign.score}/100):`, 'cyan');
  log(`    ${results.imageQuality.colorDesign.assessment}`, 'reset');
  log(`    ${results.imageQuality.colorDesign.details}`, 'reset');
  
  // Description Match
  printSection('🔍 SO SÁNH MÔ TẢ');
  log(`  Match Score: ${results.descriptionMatch.matchScore}/100`, 'cyan');
  log(`  Misleading Risk: ${results.descriptionMatch.misleadingRisk}`, 
      results.descriptionMatch.misleadingRisk === 'high' ? 'red' : 
      results.descriptionMatch.misleadingRisk === 'medium' ? 'yellow' : 'green');
  
  if (results.descriptionMatch.discrepancies.length > 0) {
    log(`\n  Sự khác biệt:`, 'yellow');
    results.descriptionMatch.discrepancies.forEach((d, i) => {
      const severityColor = d.severity === 'high' ? 'red' : d.severity === 'medium' ? 'yellow' : 'reset';
      log(`    ${i + 1}. [${d.severity.toUpperCase()}] ${d.aspect}: ${d.description}`, severityColor);
    });
  }
  
  // Review Sentiment
  printSection('💬 PHÂN TÍCH ĐÁNH GIÁ');
  log(`  Overall Sentiment: ${results.reviewSentiment.overallSentiment}`, 
      results.reviewSentiment.overallSentiment === 'positive' ? 'green' : 
      results.reviewSentiment.overallSentiment === 'negative' ? 'red' : 'yellow');
  log(`  Sentiment Score: ${results.reviewSentiment.sentimentScore}/100`, 'cyan');
  
  log(`\n  Phân bố:`, 'cyan');
  log(`    Tích cực: ${results.reviewSentiment.distribution.positive}%`, 'green');
  log(`    Trung lập: ${results.reviewSentiment.distribution.neutral}%`, 'yellow');
  log(`    Tiêu cực: ${results.reviewSentiment.distribution.negative}%`, 'red');
  
  if (results.reviewSentiment.topIssues.length > 0) {
    log(`\n  Vấn đề thường gặp:`, 'red');
    results.reviewSentiment.topIssues.forEach((issue, i) => {
      log(`    ${i + 1}. ${issue.issue} (${issue.frequency} lần)`, 'reset');
    });
  }
  
  if (results.reviewSentiment.topPraises.length > 0) {
    log(`\n  Điểm được khen ngợi:`, 'green');
    results.reviewSentiment.topPraises.forEach((praise, i) => {
      log(`    ${i + 1}. ${praise.praise} (${praise.frequency} lần)`, 'reset');
    });
  }
  
  // Strengths
  if (results.strengths.length > 0) {
    printSection('✨ ĐIỂM MẠNH');
    results.strengths.forEach((s, i) => {
      log(`  ${i + 1}. ${s}`, 'green');
    });
  }
  
  // Weaknesses
  if (results.weaknesses.length > 0) {
    printSection('⚠️  ĐIỂM YẾU');
    results.weaknesses.forEach((w, i) => {
      log(`  ${i + 1}. ${w}`, 'yellow');
    });
  }
  
  // Risks
  if (results.risks.length > 0) {
    printSection('🚨 RỦI RO');
    results.risks.forEach((r, i) => {
      log(`  ${i + 1}. ${r}`, 'red');
    });
  }
  
  // Recommendations
  if (results.recommendations.length > 0) {
    printSection('💡 ĐỀ XUẤT');
    results.recommendations.forEach((r, i) => {
      log(`  ${i + 1}. ${r}`, 'cyan');
    });
  }
}

function displayComparison(product1, product2) {
  printSection('⚖️  SO SÁNH 2 SẢN PHẨM');
  
  log('\n  Điểm tổng quan:', 'cyan');
  log(`    Sản phẩm A: ${product1.overallScore}/100 (${product1.qualityGrade})`, 
      product1.overallScore >= 70 ? 'green' : 'red');
  log(`    Sản phẩm B: ${product2.overallScore}/100 (${product2.qualityGrade})`, 
      product2.overallScore >= 70 ? 'green' : 'red');
  
  log('\n  Độ tin cậy:', 'cyan');
  log(`    Sản phẩm A: ${product1.trustScore}/100`, 
      product1.trustScore >= 70 ? 'green' : 'red');
  log(`    Sản phẩm B: ${product2.trustScore}/100`, 
      product2.trustScore >= 70 ? 'green' : 'red');
  
  log('\n  Đánh giá khách hàng:', 'cyan');
  log(`    Sản phẩm A: ${product1.reviewSentiment.sentimentScore}/100 (${product1.reviewSentiment.overallSentiment})`, 
      product1.reviewSentiment.overallSentiment === 'positive' ? 'green' : 'red');
  log(`    Sản phẩm B: ${product2.reviewSentiment.sentimentScore}/100 (${product2.reviewSentiment.overallSentiment})`, 
      product2.reviewSentiment.overallSentiment === 'positive' ? 'green' : 'red');
  
  log('\n  🏆 KẾT LUẬN:', 'yellow');
  if (product1.overallScore > product2.overallScore) {
    log(`    Sản phẩm A tốt hơn với điểm ${product1.overallScore} so với ${product2.overallScore}`, 'green');
  } else {
    log(`    Sản phẩm B tốt hơn với điểm ${product2.overallScore} so với ${product1.overallScore}`, 'green');
  }
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function simulateAnalysis() {
  log('  🔍 Analyzing image quality...', 'cyan');
  await sleep(1000);
  log('  ✅ Image analysis completed', 'green');
  
  await sleep(500);
  log('  🔍 Comparing with description...', 'cyan');
  await sleep(1000);
  log('  ✅ Description comparison completed', 'green');
  
  await sleep(500);
  log('  🔍 Analyzing customer reviews...', 'cyan');
  await sleep(1000);
  log('  ✅ Review analysis completed', 'green');
  
  await sleep(500);
  log('  🔍 Generating final assessment...', 'cyan');
  await sleep(1000);
  log('  ✅ Final assessment completed', 'green');
}

async function main() {
  printHeader('🎬 QUALITY ANALYZER - DEMO');
  
  log('\n💡 Đây là demo để xem cách Quality Analyzer hoạt động', 'yellow');
  log('💡 Sử dụng dữ liệu mẫu - KHÔNG CẦN API KEY', 'yellow');
  log('💡 Để test thật, chạy: node test-quality-simple.js', 'yellow');
  
  await sleep(2000);
  
  // Demo 1: Good Product
  printHeader('DEMO 1: SẢN PHẨM CHẤT LƯỢNG TỐT');
  displayProductInfo('Áo Thun Nam Cotton Premium', 'Thời trang nam', 299000);
  
  log('\n⏳ Đang phân tích... (mô phỏng 5 giây)', 'cyan');
  await simulateAnalysis();
  
  displayAnalysisResults(mockAnalysisResults.goodProduct);
  
  await sleep(3000);
  
  // Demo 2: Bad Product
  printHeader('DEMO 2: SẢN PHẨM CHẤT LƯỢNG KÉM');
  displayProductInfo('Áo Thun Nam Giá Rẻ', 'Thời trang nam', 99000);
  
  log('\n⏳ Đang phân tích... (mô phỏng 5 giây)', 'cyan');
  await simulateAnalysis();
  
  displayAnalysisResults(mockAnalysisResults.badProduct);
  
  await sleep(3000);
  
  // Demo 3: Comparison
  printHeader('DEMO 3: SO SÁNH 2 SẢN PHẨM');
  displayComparison(mockAnalysisResults.goodProduct, mockAnalysisResults.badProduct);
  
  // Summary
  printHeader('📊 TỔNG KẾT');
  
  log('\n✅ Quality Analyzer có thể:', 'green');
  log('  • Phân tích chất lượng sản phẩm từ hình ảnh', 'reset');
  log('  • Phát hiện gian lận trong mô tả', 'reset');
  log('  • Phân tích cảm xúc từ đánh giá khách hàng', 'reset');
  log('  • Tạo báo cáo tổng hợp với điểm số và xếp hạng', 'reset');
  log('  • So sánh nhiều sản phẩm', 'reset');
  
  log('\n🚀 Bước tiếp theo:', 'cyan');
  log('  1. Cấu hình API key trong file .env', 'reset');
  log('  2. Chạy: node test-quality-simple.js', 'reset');
  log('  3. Khởi động server: npm start', 'reset');
  log('  4. Test API với Postman', 'reset');
  
  log('\n📚 Tài liệu:', 'cyan');
  log('  • QUALITY_ANALYZER_QUICKSTART.md - Hướng dẫn nhanh', 'reset');
  log('  • QUALITY_ANALYZER.md - API documentation', 'reset');
  log('  • QUALITY_ANALYZER_ARCHITECTURE.md - Kiến trúc', 'reset');
  
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'cyan');
  log('🎉 Demo hoàn tất! Chúc bạn sử dụng Quality Analyzer thành công!', 'green');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n', 'cyan');
}

// Run demo
main().catch(error => {
  log(`\n❌ Demo failed: ${error.message}`, 'red');
  process.exit(1);
});