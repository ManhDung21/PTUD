const axios = require('axios');
const aiConfig = require('../config/ai-models');

/**
 * Text Generation Service - Sinh mô tả sản phẩm bằng AI
 */
class TextGenerationService {
  constructor() {
    this.config = aiConfig.textGeneration;
    this.apiConfig = aiConfig.api;
    this.model = this.config.default;
    this.generationParams = aiConfig.generationParams.text;
  }

  /**
   * Sinh mô tả sản phẩm đầy đủ
   * @param {Object} productData - Thông tin sản phẩm
   * @returns {Object} Mô tả đã sinh
   */
  async generateDescription(productData) {
    try {
      console.log('📝 Generating product description...');

      // Validate input
      this.validateProductData(productData);

      // Kiểm tra có API key không, nếu không thì dùng mock
      let result;
      if (this.apiConfig.huggingface.apiKey) {
        // Xây dựng prompt
        const prompt = this.buildPrompt(productData);
        result = await this.generateWithHuggingFace(prompt);
      } else if (this.apiConfig.selfHosted.endpoint) {
        // Xây dựng prompt
        const prompt = this.buildPrompt(productData);
        result = await this.generateWithSelfHosted(prompt);
      } else {
        // Không có API key, dùng mock generator
        console.log('🔄 Using mock description generator (no API key configured)');
        result = this.generateWithMock(productData);
      }

      // Parse kết quả
      const parsed = this.parseGeneratedText(result);

      // Validate và làm sạch output
      const cleaned = this.cleanAndValidate(parsed);

      // Tính điểm chất lượng
      const quality = this.calculateQuality(cleaned);

      console.log('✅ Description generated successfully');

      return {
        ...cleaned,
        quality,
        generationParams: {
          model: this.model,
          temperature: this.generationParams.temperature,
          maxLength: this.generationParams.maxLength,
          language: productData.language || 'vi'
        }
      };

    } catch (error) {
      console.error('❌ Error generating description:', error.message);
      throw error;
    }
  }

  /**
   * Validate dữ liệu sản phẩm đầu vào
   */
  validateProductData(data) {
    const required = ['productName', 'category'];
    
    for (const field of required) {
      if (!data[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
  }

  /**
   * Xây dựng prompt cho text generation
   */
  buildPrompt(productData) {
    const {
      productName,
      category,
      brand = 'No Brand',
      price = 0,
      attributes = {},
      imageAnalysis = '',
      trendKeywords = []
    } = productData;

    // Format attributes
    const attributesText = this.formatAttributes(attributes);

    // Format trend keywords
    const trendsText = trendKeywords.length > 0 
      ? trendKeywords.join(', ') 
      : 'Không có';

    // Lấy template prompt
    const template = aiConfig.prompts.descriptionGeneration.vi;

    // Replace placeholders
    const prompt = template
      .replace('{productName}', productName)
      .replace('{category}', category)
      .replace('{brand}', brand)
      .replace('{price}', this.formatPrice(price))
      .replace('{attributes}', attributesText)
      .replace('{imageAnalysis}', imageAnalysis || 'Không có phân tích ảnh')
      .replace('{trendKeywords}', trendsText);

    return prompt;
  }

  /**
   * Format attributes thành text
   */
  formatAttributes(attributes) {
    const parts = [];

    if (attributes.color && attributes.color.length > 0) {
      parts.push(`Màu sắc: ${Array.isArray(attributes.color) ? attributes.color.join(', ') : attributes.color}`);
    }

    if (attributes.size && attributes.size.length > 0) {
      parts.push(`Size: ${Array.isArray(attributes.size) ? attributes.size.join(', ') : attributes.size}`);
    }

    if (attributes.material) {
      parts.push(`Chất liệu: ${attributes.material}`);
    }

    if (attributes.style) {
      parts.push(`Phong cách: ${attributes.style}`);
    }

    if (attributes.pattern) {
      parts.push(`Họa tiết: ${attributes.pattern}`);
    }

    return parts.length > 0 ? parts.join(', ') : 'Không có thông tin chi tiết';
  }

  /**
   * Format giá tiền
   */
  formatPrice(price) {
    if (!price || price === 0) return 'Liên hệ';
    return new Intl.NumberFormat('vi-VN').format(price);
  }

  /**
   * Generate với Hugging Face API
   */
  async generateWithHuggingFace(prompt) {
    const endpoint = `${this.apiConfig.huggingface.baseUrl}/${this.model}`;

    try {
      const response = await axios.post(
        endpoint,
        {
          inputs: prompt,
          parameters: {
            max_new_tokens: this.generationParams.maxLength,
            temperature: this.generationParams.temperature,
            top_p: this.generationParams.topP,
            top_k: this.generationParams.topK,
            repetition_penalty: this.generationParams.repetitionPenalty,
            return_full_text: false
          },
          options: {
            wait_for_model: true,
            use_cache: false
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiConfig.huggingface.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: this.apiConfig.huggingface.timeout
        }
      );

      if (Array.isArray(response.data)) {
        return response.data[0]?.generated_text || response.data[0];
      }

      return response.data.generated_text || response.data;

    } catch (error) {
      if (error.response?.status === 503) {
        console.log('⏳ Model is loading, retrying in 15 seconds...');
        await this.sleep(15000);
        return this.generateWithHuggingFace(prompt);
      }
      throw error;
    }
  }

  /**
   * Generate với self-hosted model
   */
  async generateWithSelfHosted(prompt) {
    const endpoint = `${this.apiConfig.selfHosted.endpoint}/generate`;

    try {
      const response = await axios.post(
        endpoint,
        {
          prompt,
          model: this.model,
          parameters: this.generationParams
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: this.apiConfig.selfHosted.timeout
        }
      );

      return response.data.generated_text || response.data.result || response.data;

    } catch (error) {
      console.error('Error calling self-hosted model:', error.message);
      throw error;
    }
  }

  /**
   * Parse text đã generate thành structured data
   */
  parseGeneratedText(text) {
    try {
      // Thử parse JSON trước
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed;
      }

      // Nếu không phải JSON, parse thủ công
      return this.manualParse(text);

    } catch (error) {
      console.warn('⚠️  Failed to parse as JSON, using manual parsing');
      return this.manualParse(text);
    }
  }

  /**
   * Parse thủ công khi không có JSON
   */
  manualParse(text) {
    const result = {
      title: '',
      shortDescription: '',
      fullDescription: '',
      seoKeywords: [],
      suggestedCategory: ''
    };

    // Extract title (thường ở đầu hoặc sau "Tiêu đề:")
    const titleMatch = text.match(/(?:Tiêu đề|Title)[:\s]*([^\n]+)/i);
    if (titleMatch) {
      result.title = titleMatch[1].trim();
    } else {
      // Lấy dòng đầu tiên
      result.title = text.split('\n')[0].trim();
    }

    // Extract short description
    const shortMatch = text.match(/(?:Mô tả ngắn|Short Description)[:\s]*([^\n]+(?:\n[^\n]+)?)/i);
    if (shortMatch) {
      result.shortDescription = shortMatch[1].trim();
    }

    // Extract full description (phần còn lại)
    const fullMatch = text.match(/(?:Mô tả chi tiết|Full Description)[:\s]*([\s\S]+?)(?=(?:Từ khóa|Keywords|SEO)|$)/i);
    if (fullMatch) {
      result.fullDescription = fullMatch[1].trim();
    } else {
      // Lấy toàn bộ text trừ title
      result.fullDescription = text.replace(result.title, '').trim();
    }

    // Extract keywords
    const keywordsMatch = text.match(/(?:Từ khóa|Keywords|SEO)[:\s]*([^\n]+)/i);
    if (keywordsMatch) {
      result.seoKeywords = keywordsMatch[1]
        .split(/[,;]/)
        .map(k => k.trim())
        .filter(k => k.length > 0);
    }

    return result;
  }

  /**
   * Làm sạch và validate output
   */
  cleanAndValidate(data) {
    const cleaned = { ...data };

    // Clean title
    if (cleaned.title) {
      cleaned.title = this.cleanText(cleaned.title);
      if (cleaned.title.length > 200) {
        cleaned.title = cleaned.title.substring(0, 197) + '...';
      }
    } else {
      cleaned.title = 'Sản phẩm thời trang';
    }

    // Clean short description
    if (cleaned.shortDescription) {
      cleaned.shortDescription = this.cleanText(cleaned.shortDescription);
      if (cleaned.shortDescription.length > 500) {
        cleaned.shortDescription = cleaned.shortDescription.substring(0, 497) + '...';
      }
    } else {
      cleaned.shortDescription = cleaned.title;
    }

    // Clean full description
    if (cleaned.fullDescription) {
      cleaned.fullDescription = this.cleanText(cleaned.fullDescription);
    } else {
      cleaned.fullDescription = cleaned.shortDescription;
    }

    // Clean keywords
    if (Array.isArray(cleaned.seoKeywords)) {
      cleaned.seoKeywords = cleaned.seoKeywords
        .map(k => this.cleanText(k))
        .filter(k => k.length > 0 && k.length < 50)
        .slice(0, 10);
    } else {
      cleaned.seoKeywords = [];
    }

    return cleaned;
  }

  /**
   * Clean text: remove extra spaces, special chars, etc.
   */
  cleanText(text) {
    return text
      .replace(/\s+/g, ' ')
      .replace(/[^\w\sÀ-ỹ.,!?;:()\-]/g, '')
      .trim();
  }

  /**
   * Tính điểm chất lượng của mô tả
   */
  calculateQuality(data) {
    let score = 0;
    let readability = 0;
    let seoScore = 0;

    // Title quality (20 points)
    if (data.title && data.title.length >= 30 && data.title.length <= 100) {
      score += 20;
    } else if (data.title) {
      score += 10;
    }

    // Short description quality (15 points)
    if (data.shortDescription && data.shortDescription.length >= 50) {
      score += 15;
    } else if (data.shortDescription) {
      score += 8;
    }

    // Full description quality (30 points)
    if (data.fullDescription) {
      const wordCount = data.fullDescription.split(/\s+/).length;
      if (wordCount >= 100 && wordCount <= 300) {
        score += 30;
      } else if (wordCount >= 50) {
        score += 20;
      } else {
        score += 10;
      }
    }

    // SEO keywords (20 points)
    if (data.seoKeywords && data.seoKeywords.length >= 5) {
      seoScore += 20;
      score += 20;
    } else if (data.seoKeywords && data.seoKeywords.length >= 3) {
      seoScore += 15;
      score += 15;
    }

    // Readability (15 points)
    if (data.fullDescription) {
      const sentences = data.fullDescription.split(/[.!?]+/).length;
      const words = data.fullDescription.split(/\s+/).length;
      const avgWordsPerSentence = words / sentences;
      
      if (avgWordsPerSentence >= 10 && avgWordsPerSentence <= 20) {
        readability = 15;
        score += 15;
      } else {
        readability = 10;
        score += 10;
      }
    }

    return {
      score: Math.min(score, 100),
      readability,
      seoScore,
      uniqueness: 85 // Placeholder, có thể implement check duplicate sau
    };
  }

  /**
   * Generate với Mock Data (không cần API)
   */
  generateWithMock(productData) {
    const {
      productName,
      category,
      brand = 'No Brand',
      price = 0,
      attributes = {},
      imageAnalysis = '',
      trendKeywords = []
    } = productData;

    // Template descriptions theo category
    const templates = {
      'Áo thun': {
        title: `${productName} - Áo thun thời trang cao cấp`,
        shortDesc: `${productName} là mẫu áo thun ${attributes.style || 'thời trang'} với chất liệu ${attributes.material || 'co giãn tốt'}, thiết kế đơn giản nhưng tinh tế.`,
        fullDesc: `${productName} mang đến sự thoải mái tối đa với chất liệu ${attributes.material || 'cotton cao cấp'} thoáng mát. Thiết kế cổ tròn basic phù hợp cho nhiều dịp, từ đi chơi đến công sở. Màu sắc ${Array.isArray(attributes.color) ? attributes.color.join(', ') : attributes.color || 'đa dạng'} dễ phối đồ. Kích thước từ S đến XXL đáp ứng nhu cầu của nhiều khách hàng.`,
        keywords: ['áo thun', 'thời trang', 'cotton', 'thoáng mát', 'cổ tròn', 'basic']
      },
      'Áo sơ mi': {
        title: `${productName} - Áo sơ mi công sở chất lượng`,
        shortDesc: `${productName} là mẫu áo sơ mi ${attributes.style || 'công sở'} với form dáng ${attributes.fit || 'slim fit'}, mang đến vẻ ngoài chuyên nghiệp và lịch lãm.`,
        fullDesc: `${productName} được làm từ chất liệu ${attributes.material || 'cotton pha'} cao cấp, mang lại cảm giác mềm mại và thoáng khí. Thiết kế cổ bẻ lịch sự, tay dài có thể cuộn lên khi cần. Màu sắc ${Array.isArray(attributes.color) ? attributes.color.join(', ') : attributes.color || 'truyền thống'} phù hợp cho môi trường văn phòng. Có thể giặt máy, dễ chịu và bền màu.`,
        keywords: ['áo sơ mi', 'công sở', 'chuyên nghiệp', 'cotton pha', 'tay dài', 'lịch lãm']
      },
      'Quần jean': {
        title: `${productName} - Quần jean ${attributes.fit || 'slim fit'} cao cấp`,
        shortDesc: `${productName} là mẫu quần jean ${attributes.fit || 'slim fit'} với chất liệu denim ${attributes.material || 'cao cấp'}, mang đến vẻ ngoài mạnh mẽ và thời trang.`,
        fullDesc: `${productName} được sản xuất từ chất liệu denim ${attributes.material || 'co giãn'} bền bỉ, không bai xù sau nhiều lần giặt. Thiết kế ${attributes.fit || 'slim fit'} ôm sát vừa vặn, phù hợp với nhiều body type. Màu sắc ${Array.isArray(attributes.color) ? attributes.color.join(', ') : attributes.color || 'indigo'} classic. Có nhiều size từ 28-36, đáp ứng nhu cầu của cả nam và nữ.`,
        keywords: ['quần jean', 'denim', 'slim fit', 'bền bỉ', 'thời trang', 'co giãn']
      },
      'Váy': {
        title: `${productName} - Váy ${attributes.style || 'thời trang'} nữ tính`,
        shortDesc: `${productName} là mẫu váy ${attributes.style || 'dạ tiệc'} với chất liệu ${attributes.material || 'voan cao cấp'}, tôn vinh vẻ đẹp quyến rũ của phái đẹp.`,
        fullDesc: `${productName} được thiết kế tinh tế với chất liệu ${attributes.material || 'voan mỏng'} nhẹ nhàng, bay bổng. Form dáng ${attributes.fit || 'A-line'} tôn dáng, phù hợp cho các dịp đặc biệt. Màu sắc ${Array.isArray(attributes.color) ? attributes.color.join(', ') : attributes.color || 'đa dạng'} nổi bật. Kích thước từ S đến XL, dễ chịu khi mặc cả ngày.`,
        keywords: ['váy', 'nữ tính', 'thời trang', 'voan', 'bay bổng', 'quyến rũ']
      },
      'Giày sneaker': {
        title: `${productName} - Giày sneaker ${attributes.style || 'thời trang'} chất lượng`,
        shortDesc: `${productName} là mẫu giày sneaker ${attributes.style || 'đi phố'} với thiết kế hiện đại, mang đến sự thoải mái và phong cách cho mỗi bước đi.`,
        fullDesc: `${productName} được làm từ chất liệu ${attributes.material || 'da tổng hợp'} cao cấp, êm ái và bền bỉ. Đế giày ${attributes.sole || 'EVA'} nhẹ nhàng, thoáng khí. Thiết kế ${attributes.style || 'sporty'} phù hợp cho đi chơi, tập gym hay đi làm. Màu sắc ${Array.isArray(attributes.color) ? attributes.color.join(', ') : attributes.color || 'trắng đen'} dễ phối đồ. Size từ 35-45.`,
        keywords: ['giày sneaker', 'thời trang', 'thoáng khí', 'da tổng hợp', 'đế EVA', 'phong cách']
      },
      'Túi xách': {
        title: `${productName} - Túi xách ${attributes.style || 'thời trang'} cao cấp`,
        shortDesc: `${productName} là mẫu túi xách ${attributes.style || 'nữ tính'} với chất liệu ${attributes.material || 'da thật'}, mang đến sự sang trọng và tiện dụng.`,
        fullDesc: `${productName} được chế tác từ chất liệu ${attributes.material || 'da bò thật'} cao cấp, bền đẹp theo thời gian. Thiết kế ${attributes.style || 'cổ điển'} với nhiều ngăn chứa tiện lợi. Quai đeo ${attributes.strap || 'dài'} thoải mái, phù hợp cho đi làm hoặc dạo phố. Màu sắc ${Array.isArray(attributes.color) ? attributes.color.join(', ') : attributes.color || 'đen nâu'} dễ phối. Dung tích ${attributes.capacity || 'vừa phải'} chứa vừa đủ đồ dùng cá nhân.`,
        keywords: ['túi xách', 'da thật', 'sang trọng', 'thời trang', 'nhiều ngăn', 'bền đẹp']
      },
      'Mũ': {
        title: `${productName} - Mũ ${attributes.style || 'thời trang'} unisex`,
        shortDesc: `${productName} là mẫu mũ ${attributes.style || 'baseball'} với thiết kế năng động, bảo vệ đầu hiệu quả khỏi nắng mưa.`,
        fullDesc: `${productName} được làm từ chất liệu ${attributes.material || 'cotton canvas'} thoáng mát, co giãn tốt. Thiết kế ${attributes.style || '6 panel'} với logo nổi bật, phù hợp cho cả nam và nữ. Viền mũ ${attributes.brim || 'cứng'} bảo vệ mắt khỏi ánh nắng. Màu sắc ${Array.isArray(attributes.color) ? attributes.color.join(', ') : attributes.color || 'đa dạng'} dễ phối đồ. Size adjustable, một size cho tất cả.`,
        keywords: ['mũ', 'baseball', 'thoáng mát', 'bảo vệ', 'unisex', 'năng động']
      }
    };

    // Lấy template phù hợp hoặc dùng mặc định
    const categoryKey = Object.keys(templates).find(key => productName.includes(key) || category.includes(key));
    const template = templates[categoryKey] || {
      title: `${productName} - Sản phẩm ${category} chất lượng`,
      shortDesc: `${productName} là sản phẩm ${category} cao cấp với chất liệu tốt, thiết kế đẹp và giá cả phải chăng.`,
      fullDesc: `${productName} được sản xuất từ chất liệu ${attributes.material || 'cao cấp'}, mang đến sự thoải mái và bền bỉ. Thiết kế tinh tế phù hợp với nhiều đối tượng khách hàng. Màu sắc ${Array.isArray(attributes.color) ? attributes.color.join(', ') : attributes.color || 'đa dạng'} dễ phối đồ. Chúng tôi cam kết chất lượng và dịch vụ tốt nhất.`,
      keywords: ['sản phẩm', 'chất lượng', 'thời trang', 'bền bỉ', 'tiện dụng']
    };

    // Tích hợp trend keywords nếu có
    if (trendKeywords.length > 0) {
      template.fullDesc += ` Sản phẩm đang theo xu hướng ${trendKeywords.slice(0, 3).join(', ')}.`;
      template.keywords.push(...trendKeywords.slice(0, 3));
    }

    // Tích hợp image analysis nếu có
    if (imageAnalysis) {
      template.fullDesc += ` ${imageAnalysis}`;
    }

    // Thêm thông tin giá
    if (price > 0) {
      template.fullDesc += ` Giá chỉ ${new Intl.NumberFormat('vi-VN').format(price)} VNĐ.`;
    }

    // Trả về dưới dạng JSON string
    return JSON.stringify({
      title: template.title,
      shortDescription: template.shortDesc,
      fullDescription: template.fullDesc,
      seoKeywords: template.keywords,
      suggestedCategory: category
    });
  }

  /**
   * Helper: Sleep function
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Thay đổi model
   */
  setModel(modelName) {
    if (this.config[modelName]) {
      this.model = this.config[modelName].model;
      console.log(`✅ Switched to model: ${this.model}`);
    } else {
      throw new Error(`Model ${modelName} not found`);
    }
  }

  /**
   * Cập nhật generation parameters
   */
  updateParams(params) {
    this.generationParams = {
      ...this.generationParams,
      ...params
    };
  }
}

module.exports = new TextGenerationService();