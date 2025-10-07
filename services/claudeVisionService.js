/**
 * Claude 3 Vision Service
 * Tích hợp Anthropic Claude 3 API để phân tích ảnh sản phẩm
 */

const axios = require('axios');
const logger = require('../utils/logger');
const fs = require('fs').promises;

class ClaudeVisionService {
  constructor() {
    this.apiKey = process.env.ANTHROPIC_API_KEY;
    this.model = process.env.CLAUDE_MODEL || 'claude-3-opus-20240229'; // opus, sonnet, haiku
    this.apiUrl = 'https://api.anthropic.com/v1/messages';
    this.maxTokens = parseInt(process.env.CLAUDE_MAX_TOKENS) || 2000;
    this.apiVersion = '2023-06-01';
  }

  /**
   * Phân tích chất lượng sản phẩm từ ảnh
   */
  async analyzeProductQuality(imageSource, productInfo = {}) {
    try {
      const imageContent = await this._prepareImageContent(imageSource);
      const prompt = this._buildQualityPrompt(productInfo);
      
      const response = await axios.post(
        this.apiUrl,
        {
          model: this.model,
          max_tokens: this.maxTokens,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image',
                  source: imageContent
                },
                {
                  type: 'text',
                  text: prompt
                }
              ]
            }
          ]
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': this.apiVersion,
            'content-type': 'application/json'
          }
        }
      );

      const analysis = response.data.content[0].text;
      return this._parseQualityAnalysis(analysis);

    } catch (error) {
      logger.error('Claude Vision analysis error:', error.response?.data || error.message);
      throw new Error(`Claude Vision analysis failed: ${error.message}`);
    }
  }

  /**
   * So sánh ảnh với mô tả sản phẩm
   */
  async compareImageWithDescription(imageSource, description, productInfo = {}) {
    try {
      const imageContent = await this._prepareImageContent(imageSource);
      const prompt = this._buildComparisonPrompt(description, productInfo);
      
      const response = await axios.post(
        this.apiUrl,
        {
          model: this.model,
          max_tokens: this.maxTokens,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image',
                  source: imageContent
                },
                {
                  type: 'text',
                  text: prompt
                }
              ]
            }
          ]
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': this.apiVersion,
            'content-type': 'application/json'
          }
        }
      );

      const comparison = response.data.content[0].text;
      return this._parseComparison(comparison);

    } catch (error) {
      logger.error('Claude Vision comparison error:', error.response?.data || error.message);
      throw new Error(`Claude Vision comparison failed: ${error.message}`);
    }
  }

  /**
   * Phân tích nhiều ảnh cùng lúc
   */
  async analyzeMultipleImages(imageSources, productInfo = {}) {
    try {
      const imageContents = await Promise.all(
        imageSources.map(source => this._prepareImageContent(source))
      );
      
      const prompt = this._buildMultiImagePrompt(productInfo);
      
      const content = [
        ...imageContents.map(img => ({
          type: 'image',
          source: img
        })),
        {
          type: 'text',
          text: prompt
        }
      ];

      const response = await axios.post(
        this.apiUrl,
        {
          model: this.model,
          max_tokens: this.maxTokens,
          messages: [
            {
              role: 'user',
              content: content
            }
          ]
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': this.apiVersion,
            'content-type': 'application/json'
          }
        }
      );

      const analysis = response.data.content[0].text;
      return this._parseMultiImageAnalysis(analysis);

    } catch (error) {
      logger.error('Claude Vision multi-image analysis error:', error.response?.data || error.message);
      throw new Error(`Claude Vision multi-image analysis failed: ${error.message}`);
    }
  }

  /**
   * Prepare image content (base64 hoặc URL)
   */
  async _prepareImageContent(imageSource) {
    try {
      // Nếu là URL
      if (imageSource.startsWith('http://') || imageSource.startsWith('https://')) {
        // Download và convert to base64
        const response = await axios.get(imageSource, {
          responseType: 'arraybuffer'
        });
        
        const base64 = Buffer.from(response.data).toString('base64');
        const mediaType = response.headers['content-type'] || 'image/jpeg';
        
        return {
          type: 'base64',
          media_type: mediaType,
          data: base64
        };
      }
      
      // Nếu là file path
      if (await this._fileExists(imageSource)) {
        const buffer = await fs.readFile(imageSource);
        const base64 = buffer.toString('base64');
        const mediaType = this._getMediaType(imageSource);
        
        return {
          type: 'base64',
          media_type: mediaType,
          data: base64
        };
      }
      
      // Nếu đã là base64
      if (imageSource.includes('base64,')) {
        const [header, data] = imageSource.split('base64,');
        const mediaType = header.match(/:(.*?);/)[1] || 'image/jpeg';
        
        return {
          type: 'base64',
          media_type: mediaType,
          data: data
        };
      }
      
      throw new Error('Invalid image source format');
      
    } catch (error) {
      logger.error('Failed to prepare image content:', error.message);
      throw error;
    }
  }

  /**
   * Check if file exists
   */
  async _fileExists(path) {
    try {
      await fs.access(path);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get media type from file extension
   */
  _getMediaType(filePath) {
    const ext = filePath.split('.').pop().toLowerCase();
    const types = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'webp': 'image/webp'
    };
    return types[ext] || 'image/jpeg';
  }

  /**
   * Build prompt cho quality analysis
   */
  _buildQualityPrompt(productInfo) {
    const { name, category, price, description } = productInfo;

    return `Bạn là chuyên gia đánh giá chất lượng sản phẩm thời trang với nhiều năm kinh nghiệm. Hãy phân tích chi tiết sản phẩm trong ảnh.

THÔNG TIN SẢN PHẨM:
- Tên: ${name || 'Không rõ'}
- Danh mục: ${category || 'Không rõ'}
- Giá: ${price ? price.toLocaleString('vi-VN') + ' VNĐ' : 'Không rõ'}
- Mô tả: ${description || 'Không có'}

YÊU CẦU PHÂN TÍCH (trả về JSON format):
{
  "materialQuality": {
    "score": 0-100,
    "analysis": "Đánh giá chi tiết chất lượng vải/chất liệu",
    "details": {
      "fabricType": "Loại vải cụ thể",
      "texture": "Kết cấu chi tiết",
      "durability": "Độ bền ước tính",
      "comfort": "Độ thoải mái khi mặc"
    }
  },
  "craftmanship": {
    "score": 0-100,
    "analysis": "Đánh giá tay nghề may và hoàn thiện",
    "details": {
      "stitching": "Chất lượng đường may",
      "finishing": "Hoàn thiện chi tiết",
      "attention": "Sự tỉ mỉ",
      "defects": "Lỗi phát hiện (nếu có)"
    }
  },
  "colorAndDesign": {
    "score": 0-100,
    "analysis": "Đánh giá màu sắc và thiết kế",
    "details": {
      "colorAccuracy": "Độ chuẩn màu",
      "colorFastness": "Độ bền màu",
      "designQuality": "Chất lượng thiết kế",
      "aesthetics": "Tính thẩm mỹ"
    }
  },
  "overallCondition": {
    "score": 0-100,
    "analysis": "Tình trạng tổng thể",
    "issues": ["Danh sách vấn đề"],
    "strengths": ["Điểm mạnh"]
  },
  "priceValueAssessment": {
    "score": 0-100,
    "analysis": "Đánh giá giá trị so với giá bán",
    "fairPrice": "Giá hợp lý ước tính",
    "recommendation": "Gợi ý"
  },
  "overallScore": 0-100,
  "summary": "Tóm tắt đánh giá bằng tiếng Việt (3-5 câu)",
  "recommendations": ["Gợi ý cho người bán"]
}

Hãy phân tích kỹ lưỡng và trả về JSON hợp lệ.`;
  }

  /**
   * Build prompt cho comparison
   */
  _buildComparisonPrompt(description, productInfo) {
    const { name, category } = productInfo;

    return `Bạn là chuyên gia kiểm định sản phẩm. Nhiệm vụ của bạn là so sánh ảnh thực tế với mô tả để phát hiện sự không khớp hoặc gian lận.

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
      "aspect": "Khía cạnh không khớp",
      "described": "Điều được mô tả",
      "actual": "Điều thực tế trong ảnh",
      "severity": "low/medium/high",
      "impact": "Ảnh hưởng đến quyết định mua"
    }
  ],
  "matches": ["Các điểm khớp với mô tả"],
  "misleadingRisk": {
    "level": "none/low/medium/high",
    "reasons": ["Lý do đánh giá"],
    "recommendation": "Gợi ý xử lý",
    "legalRisk": "Rủi ro pháp lý (nếu có)"
  },
  "trustScore": 0-100,
  "summary": "Tóm tắt so sánh bằng tiếng Việt"
}

Hãy phân tích chi tiết và khách quan.`;
  }

  /**
   * Build prompt cho multi-image analysis
   */
  _buildMultiImagePrompt(productInfo) {
    const { name, category } = productInfo;

    return `Bạn là chuyên gia đánh giá sản phẩm. Hãy phân tích tất cả các ảnh của sản phẩm này để đánh giá tổng thể.

THÔNG TIN:
- Tên: ${name || 'Không rõ'}
- Danh mục: ${category || 'Không rõ'}

YÊU CẦU (trả về JSON format):
{
  "consistency": {
    "score": 0-100,
    "analysis": "Độ nhất quán giữa các ảnh",
    "issues": ["Vấn đề không nhất quán"]
  },
  "coverage": {
    "score": 0-100,
    "analysis": "Độ đầy đủ của bộ ảnh",
    "missing": ["Góc chụp còn thiếu"],
    "strengths": ["Điểm mạnh"]
  },
  "qualityVariation": {
    "analysis": "Sự khác biệt chất lượng",
    "bestImage": 1,
    "worstImage": 2,
    "recommendations": ["Gợi ý cải thiện"]
  },
  "professionalismScore": 0-100,
  "overallAssessment": {
    "score": 0-100,
    "summary": "Đánh giá tổng quan bằng tiếng Việt"
  }
}

Đánh số ảnh từ 1 đến n theo thứ tự.`;
  }

  /**
   * Parse quality analysis response
   */
  _parseQualityAnalysis(response) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      if (!parsed.overallScore || !parsed.summary) {
        throw new Error('Invalid response structure');
      }

      return {
        success: true,
        data: parsed,
        rawResponse: response
      };

    } catch (error) {
      logger.error('Failed to parse Claude response:', error.message);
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
      
      if (parsed.matchScore === undefined || parsed.isAccurate === undefined) {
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
      service: 'Claude 3 Vision',
      model: this.model,
      configured: this.isConfigured(),
      maxTokens: this.maxTokens,
      apiVersion: this.apiVersion
    };
  }
}

module.exports = new ClaudeVisionService();