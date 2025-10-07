/**
 * Prompt Builder Utilities
 * Xây dựng prompts tối ưu cho AI models
 */

/**
 * Build prompt for image analysis
 */
function buildImageAnalysisPrompt(options = {}) {
  const {
    language = 'vi',
    focus = 'general', // general, color, style, material
    detail = 'medium' // low, medium, high
  } = options;

  const prompts = {
    vi: {
      general: {
        low: 'Mô tả ngắn gọn sản phẩm trong ảnh.',
        medium: 'Mô tả chi tiết sản phẩm thời trang trong ảnh: loại sản phẩm, màu sắc, kiểu dáng.',
        high: 'Phân tích chi tiết sản phẩm thời trang trong ảnh: loại sản phẩm, màu sắc chính và phụ, chất liệu (nếu nhìn thấy), kiểu dáng, phong cách, họa tiết, và các chi tiết đặc biệt.'
      },
      color: 'Tập trung mô tả màu sắc của sản phẩm trong ảnh. Liệt kê tất cả màu sắc có thể nhìn thấy.',
      style: 'Mô tả phong cách và kiểu dáng của sản phẩm. Sản phẩm này thuộc phong cách nào? (basic, streetwear, vintage, formal, casual...)',
      material: 'Dựa vào hình ảnh, hãy đoán chất liệu của sản phẩm này. Có thể là cotton, polyester, da, jean, v.v.'
    },
    en: {
      general: {
        low: 'Briefly describe the product in the image.',
        medium: 'Describe the fashion product in detail: product type, colors, style.',
        high: 'Analyze the fashion product in detail: product type, main and secondary colors, material (if visible), design, style, patterns, and special details.'
      },
      color: 'Focus on describing the colors of the product. List all visible colors.',
      style: 'Describe the style and design of the product. What style category does it belong to?',
      material: 'Based on the image, guess the material of this product.'
    }
  };

  const langPrompts = prompts[language] || prompts.vi;
  
  if (focus === 'general') {
    return langPrompts.general[detail];
  }
  
  return langPrompts[focus] || langPrompts.general.medium;
}

/**
 * Build prompt for description generation
 */
function buildDescriptionPrompt(productData, options = {}) {
  const {
    language = 'vi',
    tone = 'friendly', // friendly, professional, casual, luxury
    length = 'medium', // short, medium, long
    includeTrends = true
  } = options;

  const tones = {
    vi: {
      friendly: 'Viết với giọng văn thân thiện, gần gũi như đang tư vấn cho bạn bè.',
      professional: 'Viết với giọng văn chuyên nghiệp, lịch sự, trang trọng.',
      casual: 'Viết với giọng văn thoải mái, trẻ trung, năng động.',
      luxury: 'Viết với giọng văn sang trọng, đẳng cấp, tinh tế.'
    }
  };

  const lengths = {
    short: '50-100 từ',
    medium: '150-200 từ',
    long: '250-300 từ'
  };

  let prompt = `Bạn là chuyên gia viết mô tả sản phẩm cho sàn thương mại điện tử.\n\n`;
  
  prompt += `Thông tin sản phẩm:\n`;
  prompt += `- Tên: ${productData.productName}\n`;
  prompt += `- Loại: ${productData.category}\n`;
  
  if (productData.brand) {
    prompt += `- Thương hiệu: ${productData.brand}\n`;
  }
  
  if (productData.price) {
    prompt += `- Giá: ${productData.price} VNĐ\n`;
  }
  
  if (productData.attributes) {
    prompt += `- Thuộc tính: ${JSON.stringify(productData.attributes)}\n`;
  }
  
  if (productData.imageAnalysis) {
    prompt += `- Phân tích từ ảnh: ${productData.imageAnalysis}\n`;
  }
  
  if (includeTrends && productData.trendKeywords && productData.trendKeywords.length > 0) {
    prompt += `- Từ khóa xu hướng: ${productData.trendKeywords.join(', ')}\n`;
  }
  
  prompt += `\n`;
  prompt += `Yêu cầu:\n`;
  prompt += `1. Tạo tiêu đề sản phẩm (60-80 ký tự, SEO-friendly)\n`;
  prompt += `2. Mô tả ngắn (2-3 câu, thu hút)\n`;
  prompt += `3. Mô tả chi tiết (${lengths[length]})\n`;
  prompt += `4. Từ khóa SEO (5-7 từ khóa)\n`;
  prompt += `5. Gợi ý danh mục phù hợp\n\n`;
  
  prompt += `Phong cách viết: ${tones[language][tone]}\n\n`;
  
  if (includeTrends && productData.trendKeywords) {
    prompt += `Lưu ý: Tích hợp các từ khóa xu hướng một cách tự nhiên vào mô tả.\n\n`;
  }
  
  prompt += `Trả lời theo định dạng JSON:\n`;
  prompt += `{\n`;
  prompt += `  "title": "...",\n`;
  prompt += `  "shortDescription": "...",\n`;
  prompt += `  "fullDescription": "...",\n`;
  prompt += `  "seoKeywords": ["...", "..."],\n`;
  prompt += `  "suggestedCategory": "..."\n`;
  prompt += `}`;
  
  return prompt;
}

/**
 * Build prompt for trend-aware description
 */
function buildTrendAwarePrompt(productData, trendData) {
  let prompt = buildDescriptionPrompt(productData, {
    includeTrends: true
  });
  
  if (trendData && trendData.keywords && trendData.keywords.length > 0) {
    prompt += `\n\nCác từ khóa đang trending:\n`;
    trendData.keywords.slice(0, 10).forEach(k => {
      prompt += `- ${k.keyword} (score: ${k.score})\n`;
    });
  }
  
  if (trendData && trendData.hashtags && trendData.hashtags.length > 0) {
    prompt += `\nHashtags phổ biến:\n`;
    trendData.hashtags.slice(0, 5).forEach(h => {
      prompt += `- ${h.tag}\n`;
    });
  }
  
  return prompt;
}

/**
 * Build SEO-optimized title
 */
function buildSEOTitle(productName, category, keywords = []) {
  let title = productName;
  
  // Add category if not in name
  if (!title.toLowerCase().includes(category.toLowerCase())) {
    title += ` - ${category}`;
  }
  
  // Add top keyword if space allows
  if (keywords.length > 0 && title.length < 60) {
    const keyword = keywords[0];
    if (!title.toLowerCase().includes(keyword.toLowerCase())) {
      title += ` ${keyword}`;
    }
  }
  
  // Truncate if too long
  if (title.length > 80) {
    title = title.substring(0, 77) + '...';
  }
  
  return title;
}

/**
 * Extract keywords from text
 */
function extractKeywords(text, limit = 10) {
  // Remove common words
  const stopWords = [
    'và', 'của', 'có', 'là', 'được', 'cho', 'với', 'từ', 'này', 'các',
    'một', 'để', 'trong', 'không', 'những', 'đã', 'sẽ', 'bạn', 'người'
  ];
  
  // Split and clean
  const words = text
    .toLowerCase()
    .replace(/[^\w\sÀ-ỹ]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.includes(word));
  
  // Count frequency
  const frequency = {};
  words.forEach(word => {
    frequency[word] = (frequency[word] || 0) + 1;
  });
  
  // Sort by frequency
  const sorted = Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
  
  return sorted;
}

module.exports = {
  buildImageAnalysisPrompt,
  buildDescriptionPrompt,
  buildTrendAwarePrompt,
  buildSEOTitle,
  extractKeywords
};