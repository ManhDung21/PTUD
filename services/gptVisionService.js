/**
 * GPT-4 Vision Service
 * Tích hợp OpenAI GPT-4 Vision API để phân tích ảnh sản phẩm
 */

const axios = require('axios');
const logger = require('../utils/logger');

class GPTVisionService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.model = process.env.GPT_VISION_MODEL || 'gpt-4-vision-preview';
    this.apiUrl = 'https://api.openai.com/v1/chat/completions';
    this.maxTokens = parseInt(process.env.GPT_MAX_TOKENS) || 2000;
  }

  /**
   * Phân tích chất lượng sản phẩm từ ảnh
   */
  async analyzeProductQuality(imageUrl, productInfo = {}) {
    try {
      const prompt = this._buildQualityPrompt(productInfo);
      
      const response = await axios.post(
        this.apiUrl,
        {
          model: this.model,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: prompt
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: imageUrl,
                    detail: 'high' // high, low, auto
                  }
                }
              ]
            }
          ],
          max_tokens: this.maxTokens,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const analysis = response.data.choices[0].message.content;
      return this._parseQualityAnalysis(analysis);

    } catch (error) {
      logger.error('GPT Vision analysis error:', error.response?.data || error.message);
      throw new Error(`GPT Vision analysis failed: ${error.message}`);
    }
  }

  /**
   * So sánh ảnh với mô tả sản phẩm (detect misleading)
   */
  async compareImageWithDescription(imageUrl, description, productInfo = {}) {
    try {
      const prompt = this._buildComparisonPrompt(description, productInfo);
      
      const response = await axios.post(
        this.apiUrl,
        {
          model: this.model,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: prompt
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: imageUrl,
                    detail: 'high'
                  }
                }
              ]
            }
          ],
          max_tokens: this.maxTokens,
          temperature: 0.5
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const comparison = response.data.choices[0].message.content;
      return this._parseComparison(comparison);

    } catch (error) {
      logger.error('GPT Vision comparison error:', error.response?.data || error.message);
      throw new Error(`GPT Vision comparison failed: ${error.message}`);
    }
  }

  /**
   * Phân tích nhiều ảnh cùng lúc
   */
  async analyzeMultipleImages(imageUrls, productInfo = {}) {
    try {
      const prompt = this._buildMultiImagePrompt(productInfo);
      
      const imageContents = imageUrls.map(url => ({
        type: 'image_url',
        image_url: {
          url: url,
          detail: 'high'
        }
      }));

      const response = await axios.post(
        this.apiUrl,
        {
          model: this.model,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: prompt
                },
                ...imageContents
              ]
            }
          ],
          max_tokens: this.maxTokens,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const analysis = response.data.choices[0].message.content;
      return this._parseMultiImageAnalysis(analysis);

    } catch (error) {
      logger.error('GPT Vision multi-image analysis error:', error.response?.data || error.message);
      throw new Error(`GPT Vision multi-image analysis failed: ${error.message}`);
    }
  }

  /**
   * Build prompt cho quality analysis
   */
  _buildQualityPrompt(productInfo) {
    const { name, category, price, description } = productInfo;

    return `Bạn là chuyên gia đánh giá chất lượng sản phẩm thời trang. Hãy phân tích chi tiết sản phẩm trong ảnh.

THÔNG TIN SẢN PHẨM:
- Tên: ${name || 'Không rõ'}
- Danh mục: ${category || 'Không rõ'}
- Giá: ${price ? price.toLocaleString('vi-VN') + ' VNĐ' : 'Không rõ'}
- Mô tả: ${description || 'Không có'}

YÊU CẦU PHÂN TÍCH (trả về JSON format):
{
  "materialQuality": {
    "score": 0-100,
    "analysis": "Đánh giá chất lượng vải/chất liệu",
    "details": {
      "fabricType": "Loại vải (cotton, polyester, silk...)",
      "texture": "Kết cấu (mịn, thô, dày, mỏng...)",
      "durability": "Độ bền ước tính"
    }
  },
  "craftmanship": {
    "score": 0-100,
    "analysis": "Đánh giá tay nghề may",
    "details": {
      "stitching": "Chất lượng đường may",
      "finishing": "Hoàn thiện (cúc, khóa, viền...)",
      "attention": "Sự tỉ mỉ trong chi tiết"
    }
  },
  "colorAndDesign": {
    "score": 0-100,
    "analysis": "Đánh giá màu sắc và thiết kế",
    "details": {
      "colorAccuracy": "Độ chuẩn màu",
      "colorFastness": "Độ bền màu ước tính",
      "designQuality": "Chất lượng thiết kế"
    }
  },
  "overallCondition": {
    "score": 0-100,
    "analysis": "Tình trạng tổng thể",
    "issues": ["Danh sách vấn đề phát hiện (nếu có)"],
    "strengths": ["Điểm mạnh của sản phẩm"]
  },
  "priceValueAssessment": {
    "score": 0-100,
    "analysis": "Đánh giá giá trị so với giá bán",
    "recommendation": "Gợi ý giá hợp lý"
  },
  "overallScore": 0-100,
  "summary": "Tóm tắt đánh giá tổng quan bằng tiếng Việt"
}

Hãy phân tích kỹ lưỡng và trả về JSON hợp lệ.`;
  }

  /**
   * Build prompt cho comparison
   */
  _buildComparisonPrompt(description, productInfo) {
    const { name, category } = productInfo;

    return `Bạn là chuyên gia kiểm định sản phẩm. Hãy so sánh ảnh sản phẩm với mô tả để phát hiện sự không khớp.

THÔNG TIN:
- Tên sản phẩm: ${name || 'Không rõ'}
- Danh mục: ${category || 'Không rõ'}

MÔ TẢ SẢN PHẨM:
${description}

YÊU CẦU (trả về JSON format):
{
  "matchScore": 0-100,
  "isAccurate": true/false,
  "discrepancies": [
    {
      "aspect": "Khía cạnh không khớp (màu sắc, kiểu dáng, chất liệu...)",
      "described": "Điều được mô tả",
      "actual": "Điều thực tế trong ảnh",
      "severity": "low/medium/high"
    }
  ],
  "matches": [
    "Các điểm khớp với mô tả"
  ],
  "misleadingRisk": {
    "level": "none/low/medium/high",
    "reasons": ["Lý do đánh giá"],
    "recommendation": "Gợi ý xử lý"
  },
  "summary": "Tóm tắt so sánh bằng tiếng Việt"
}

Hãy phân tích chi tiết và trả về JSON hợp lệ.`;
  }

  /**
   * Build prompt cho multi-image analysis
   */
  _buildMultiImagePrompt(productInfo) {
    const { name, category } = productInfo;

    return `Bạn là chuyên gia đánh giá sản phẩm. Hãy phân tích tất cả các ảnh của sản phẩm này.

THÔNG TIN:
- Tên: ${name || 'Không rõ'}
- Danh mục: ${category || 'Không rõ'}

YÊU CẦU (trả về JSON format):
{
  "consistency": {
    "score": 0-100,
    "analysis": "Độ nhất quán giữa các ảnh",
    "issues": ["Vấn đề không nhất quán (nếu có)"]
  },
  "coverage": {
    "score": 0-100,
    "analysis": "Độ đầy đủ của bộ ảnh",
    "missing": ["Góc chụp còn thiếu"],
    "strengths": ["Điểm mạnh của bộ ảnh"]
  },
  "qualityVariation": {
    "analysis": "Sự khác biệt chất lượng giữa các ảnh",
    "bestImage": "Ảnh tốt nhất (số thứ tự)",
    "worstImage": "Ảnh kém nhất (số thứ tự)"
  },
  "overallAssessment": {
    "score": 0-100,
    "summary": "Đánh giá tổng quan bằng tiếng Việt"
  }
}

Hãy phân tích và trả về JSON hợp lệ.`;
  }

  /**
   * Parse quality analysis response
   */
  _parseQualityAnalysis(response) {
    try {
      // Tìm JSON trong response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate structure
      if (!parsed.overallScore || !parsed.summary) {
        throw new Error('Invalid response structure');
      }

      return {
        success: true,
        data: parsed,
        rawResponse: response
      };

    } catch (error) {
      logger.error('Failed to parse GPT response:', error.message);
      return {
        success: false,
        error: 'Failed to parse analysis',
        rawResponse: response
      };
    }
  }

  /**
   * Parse comparison response
   */
  _parseComparison(response) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      if (!parsed.matchScore || !parsed.isAccurate === undefined) {
        throw new Error('Invalid response structure');
      }

      return {
        success: true,
        data: parsed,
        rawResponse: response
      };

    } catch (error) {
      logger.error('Failed to parse comparison:', error.message);
      return {
        success: false,
        error: 'Failed to parse comparison',
        rawResponse: response
      };
    }
  }

  /**
   * Parse multi-image analysis response
   */
  _parseMultiImageAnalysis(response) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      if (!parsed.consistency || !parsed.coverage) {
        throw new Error('Invalid response structure');
      }

      return {
        success: true,
        data: parsed,
        rawResponse: response
      };

    } catch (error) {
      logger.error('Failed to parse multi-image analysis:', error.message);
      return {
        success: false,
        error: 'Failed to parse analysis',
        rawResponse: response
      };
    }
  }

  /**
   * Check if service is configured
   */
  isConfigured() {
    return !!this.apiKey;
  }

  /**
   * Get service info
   */
  getInfo() {
    return {
      service: 'GPT-4 Vision',
      model: this.model,
      configured: this.isConfigured(),
      maxTokens: this.maxTokens
    };
  }
}

module.exports = new GPTVisionService();