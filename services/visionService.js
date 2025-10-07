const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const aiConfig = require('../config/ai-models');

/**
 * Vision Service - Phân tích hình ảnh sản phẩm bằng AI
 */
class VisionService {
  constructor() {
    this.config = aiConfig.vision;
    this.apiConfig = aiConfig.api;
    this.model = this.config.default;
  }

  /**
   * Phân tích hình ảnh sản phẩm
   * @param {string} imagePath - Đường dẫn đến file ảnh
   * @param {string} language - Ngôn ngữ output ('vi' hoặc 'en')
   * @returns {Object} Kết quả phân tích
   */
  async analyzeImage(imagePath, language = 'vi') {
    try {
      console.log(`🔍 Analyzing image: ${imagePath}`);
      
      // Kiểm tra file tồn tại
      if (!fs.existsSync(imagePath)) {
        throw new Error('Image file not found');
      }

      // Chọn phương thức phân tích
      let result;
      if (this.apiConfig.huggingface.apiKey) {
        result = await this.analyzeWithHuggingFace(imagePath, language);
      } else if (this.apiConfig.selfHosted.endpoint) {
        result = await this.analyzeWithSelfHosted(imagePath, language);
      } else {
        throw new Error('No AI service configured. Please set HUGGINGFACE_API_KEY or AI_MODEL_ENDPOINT');
      }

      // Parse và cấu trúc kết quả
      const structured = this.structureAnalysisResult(result, language);
      
      console.log('✅ Image analysis completed');
      return structured;

    } catch (error) {
      console.error('❌ Error analyzing image:', error.message);
      throw error;
    }
  }

  /**
   * Phân tích bằng Hugging Face API
   */
  async analyzeWithHuggingFace(imagePath, language) {
    const endpoint = `${this.apiConfig.huggingface.baseUrl}/${this.model}`;
    const imageBuffer = fs.readFileSync(imagePath);

    // Tạo prompt phù hợp
    const prompt = this.buildPrompt(language);

    try {
      const response = await axios.post(
        endpoint,
        imageBuffer,
        {
          headers: {
            'Authorization': `Bearer ${this.apiConfig.huggingface.apiKey}`,
            'Content-Type': 'application/octet-stream'
          },
          params: {
            wait_for_model: true
          },
          timeout: this.apiConfig.huggingface.timeout
        }
      );

      // Xử lý response từ BLIP-2 hoặc LLaVA
      if (Array.isArray(response.data)) {
        return response.data[0]?.generated_text || response.data[0];
      }
      
      return response.data.generated_text || response.data;

    } catch (error) {
      if (error.response?.status === 503) {
        // Model đang loading, retry sau vài giây
        console.log('⏳ Model is loading, retrying in 10 seconds...');
        await this.sleep(10000);
        return this.analyzeWithHuggingFace(imagePath, language);
      }
      throw error;
    }
  }

  /**
   * Phân tích bằng self-hosted model
   */
  async analyzeWithSelfHosted(imagePath, language) {
    const endpoint = `${this.apiConfig.selfHosted.endpoint}/analyze`;
    const formData = new FormData();
    
    formData.append('image', fs.createReadStream(imagePath));
    formData.append('prompt', this.buildPrompt(language));
    formData.append('model', this.model);

    try {
      const response = await axios.post(endpoint, formData, {
        headers: {
          ...formData.getHeaders()
        },
        timeout: this.apiConfig.selfHosted.timeout
      });

      return response.data.result || response.data;

    } catch (error) {
      console.error('Error calling self-hosted model:', error.message);
      throw error;
    }
  }

  /**
   * Xây dựng prompt cho vision model
   */
  buildPrompt(language) {
    const prompts = aiConfig.prompts.imageAnalysis;
    return prompts[language] || prompts.vi;
  }

  /**
   * Cấu trúc hóa kết quả phân tích
   */
  structureAnalysisResult(rawResult, language) {
    // Parse text result thành structured data
    const result = {
      rawDescription: rawResult,
      category: this.extractCategory(rawResult),
      attributes: this.extractAttributes(rawResult),
      confidence: this.calculateConfidence(rawResult),
      language: language
    };

    return result;
  }

  /**
   * Trích xuất danh mục sản phẩm từ mô tả
   */
  extractCategory(description) {
    const categories = aiConfig.categories;
    const lowerDesc = description.toLowerCase();

    // Kiểm tra từng danh mục
    for (const [key, value] of Object.entries(categories)) {
      // Kiểm tra tên danh mục chính
      if (lowerDesc.includes(value.vi.toLowerCase())) {
        return value.vi;
      }

      // Kiểm tra subcategories
      for (const sub of value.subcategories) {
        if (lowerDesc.includes(sub.toLowerCase())) {
          return sub;
        }
      }
    }

    return 'Khác';
  }

  /**
   * Trích xuất các thuộc tính sản phẩm
   */
  extractAttributes(description) {
    const attributes = {
      colors: this.extractColors(description),
      materials: this.extractMaterials(description),
      styles: this.extractStyles(description),
      patterns: this.extractPatterns(description)
    };

    return attributes;
  }

  /**
   * Trích xuất màu sắc
   */
  extractColors(description) {
    const colorKeywords = {
      'đen': 'Đen',
      'trắng': 'Trắng',
      'xám': 'Xám',
      'đỏ': 'Đỏ',
      'xanh': 'Xanh',
      'vàng': 'Vàng',
      'hồng': 'Hồng',
      'nâu': 'Nâu',
      'be': 'Be',
      'cam': 'Cam',
      'tím': 'Tím',
      'black': 'Đen',
      'white': 'Trắng',
      'gray': 'Xám',
      'red': 'Đỏ',
      'blue': 'Xanh',
      'yellow': 'Vàng',
      'pink': 'Hồng',
      'brown': 'Nâu',
      'beige': 'Be',
      'orange': 'Cam',
      'purple': 'Tím'
    };

    const found = [];
    const lowerDesc = description.toLowerCase();

    for (const [keyword, color] of Object.entries(colorKeywords)) {
      if (lowerDesc.includes(keyword)) {
        if (!found.includes(color)) {
          found.push(color);
        }
      }
    }

    return found;
  }

  /**
   * Trích xuất chất liệu
   */
  extractMaterials(description) {
    const materialKeywords = [
      'cotton', 'bông', 'polyester', 'jean', 'denim', 'da', 'leather',
      'vải', 'lụa', 'silk', 'len', 'wool', 'kaki', 'nhung', 'velvet',
      'nỉ', 'fleece', 'thun', 'spandex', 'linen', 'vải lanh'
    ];

    const found = [];
    const lowerDesc = description.toLowerCase();

    for (const material of materialKeywords) {
      if (lowerDesc.includes(material.toLowerCase())) {
        found.push(material);
      }
    }

    return found;
  }

  /**
   * Trích xuất phong cách
   */
  extractStyles(description) {
    const styleKeywords = [
      'basic', 'cơ bản', 'streetwear', 'vintage', 'retro', 'minimalist',
      'tối giản', 'oversized', 'rộng', 'slim fit', 'ôm', 'casual', 'thể thao',
      'sporty', 'formal', 'lịch sự', 'elegant', 'sang trọng', 'trendy', 'hợp thời trang'
    ];

    const found = [];
    const lowerDesc = description.toLowerCase();

    for (const style of styleKeywords) {
      if (lowerDesc.includes(style.toLowerCase())) {
        found.push(style);
      }
    }

    return found;
  }

  /**
   * Trích xuất họa tiết
   */
  extractPatterns(description) {
    const patternKeywords = [
      'trơn', 'solid', 'kẻ sọc', 'striped', 'kẻ caro', 'checkered', 'plaid',
      'hoa', 'floral', 'chấm bi', 'polka dot', 'họa tiết', 'pattern',
      'in hình', 'printed', 'thêu', 'embroidered'
    ];

    const found = [];
    const lowerDesc = description.toLowerCase();

    for (const pattern of patternKeywords) {
      if (lowerDesc.includes(pattern.toLowerCase())) {
        found.push(pattern);
      }
    }

    return found;
  }

  /**
   * Tính độ tin cậy của phân tích
   */
  calculateConfidence(description) {
    // Đơn giản: dựa vào độ dài và chi tiết của mô tả
    const length = description.length;
    const hasDetails = description.split('.').length > 2;
    
    let confidence = 0.5;
    
    if (length > 100) confidence += 0.2;
    if (length > 200) confidence += 0.1;
    if (hasDetails) confidence += 0.2;
    
    return Math.min(confidence, 1.0);
  }

  /**
   * Helper: Sleep function
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Thay đổi model đang sử dụng
   */
  setModel(modelName) {
    if (this.config[modelName]) {
      this.model = this.config[modelName].model;
      console.log(`✅ Switched to model: ${this.model}`);
    } else {
      throw new Error(`Model ${modelName} not found in configuration`);
    }
  }
}

module.exports = new VisionService();