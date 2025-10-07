/**
 * AI Models Configuration
 * Cấu hình cho các AI models sử dụng trong hệ thống
 */

module.exports = {
  // Vision Models - Phân tích hình ảnh
  vision: {
    // Option 1: BLIP-2 (Nhẹ, nhanh - 2.7B parameters)
    blip2: {
      model: 'Salesforce/blip2-opt-2.7b',
      endpoint: process.env.AI_MODEL_ENDPOINT || 'https://api-inference.huggingface.co/models/Salesforce/blip2-opt-2.7b',
      minGPU: '6GB VRAM',
      description: 'Phù hợp cho GPU yếu, tốc độ nhanh'
    },
    
    // Option 2: LLaVA 1.5 (Chính xác hơn - 7B parameters)
    llava: {
      model: 'llava-hf/llava-1.5-7b-hf',
      endpoint: process.env.AI_MODEL_ENDPOINT || 'https://api-inference.huggingface.co/models/llava-hf/llava-1.5-7b-hf',
      minGPU: '16GB VRAM',
      description: 'Chất lượng cao, cần GPU mạnh'
    },

    // Default model to use
    default: process.env.VISION_MODEL || 'Salesforce/blip2-opt-2.7b'
  },

  // Text Generation Models - Sinh mô tả
  textGeneration: {
    // Option 1: Qwen2 (Hỗ trợ tiếng Việt tốt)
    qwen2: {
      model: 'Qwen/Qwen2-7B-Instruct',
      endpoint: process.env.AI_MODEL_ENDPOINT || 'https://api-inference.huggingface.co/models/Qwen/Qwen2-7B-Instruct',
      minGPU: '16GB VRAM',
      languages: ['vi', 'en', 'zh'],
      description: 'Hỗ trợ đa ngôn ngữ, tiếng Việt tốt'
    },

    // Option 2: Mistral (Chất lượng cao cho tiếng Anh)
    mistral: {
      model: 'mistralai/Mistral-7B-Instruct-v0.2',
      endpoint: process.env.AI_MODEL_ENDPOINT || 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2',
      minGPU: '16GB VRAM',
      languages: ['en'],
      description: 'Chất lượng cao, chủ yếu tiếng Anh'
    },

    // Option 3: Viet-GPT (Chuyên tiếng Việt - nếu có)
    vietgpt: {
      model: 'VietAI/gpt-neo-1.3B-vietnamese',
      endpoint: process.env.AI_MODEL_ENDPOINT,
      minGPU: '8GB VRAM',
      languages: ['vi'],
      description: 'Chuyên tiếng Việt'
    },

    // Default model to use
    default: process.env.TEXT_MODEL || 'Qwen/Qwen2-7B-Instruct'
  },

  // API Configuration
  api: {
    huggingface: {
      apiKey: process.env.HUGGINGFACE_API_KEY,
      baseUrl: 'https://api-inference.huggingface.co/models',
      timeout: 60000, // 60 seconds
      retries: 3
    },
    
    selfHosted: {
      endpoint: process.env.AI_MODEL_ENDPOINT,
      timeout: 120000, // 120 seconds for self-hosted
      retries: 2
    }
  },

  // Generation Parameters
  generationParams: {
    vision: {
      maxLength: 200,
      temperature: 0.7,
      topP: 0.9
    },
    
    text: {
      maxLength: 1000,
      temperature: 0.8,
      topP: 0.95,
      topK: 50,
      repetitionPenalty: 1.2
    }
  },

  // Product Categories - Danh mục sản phẩm
  categories: {
    clothing: {
      vi: 'Quần áo',
      subcategories: ['Áo thun', 'Áo sơ mi', 'Áo khoác', 'Quần jean', 'Quần short', 'Váy', 'Đầm']
    },
    shoes: {
      vi: 'Giày dép',
      subcategories: ['Giày thể thao', 'Giày da', 'Giày cao gót', 'Dép', 'Sandal']
    },
    accessories: {
      vi: 'Phụ kiện',
      subcategories: ['Túi xách', 'Ví', 'Thắt lưng', 'Mũ', 'Khăn']
    }
  },

  // Prompt Templates
  prompts: {
    imageAnalysis: {
      vi: `Phân tích chi tiết hình ảnh sản phẩm thời trang này. Hãy mô tả:
1. Loại sản phẩm (áo, quần, giày, dép...)
2. Màu sắc chính
3. Chất liệu (nếu nhìn thấy được)
4. Kiểu dáng và phong cách
5. Các chi tiết đặc biệt (họa tiết, logo, thiết kế...)

Trả lời bằng tiếng Việt, ngắn gọn và chính xác.`,
      
      en: `Analyze this fashion product image in detail. Describe:
1. Product type (shirt, pants, shoes, etc.)
2. Main colors
3. Material (if visible)
4. Style and design
5. Special details (patterns, logos, design elements...)

Answer concisely and accurately.`
    },

    descriptionGeneration: {
      vi: `Bạn là chuyên gia viết mô tả sản phẩm cho sàn thương mại điện tử.

Thông tin sản phẩm:
- Tên: {productName}
- Loại: {category}
- Thương hiệu: {brand}
- Giá: {price} VNĐ
- Thuộc tính: {attributes}
- Phân tích từ ảnh: {imageAnalysis}
- Từ khóa xu hướng: {trendKeywords}

Hãy tạo:
1. Tiêu đề sản phẩm (SEO-friendly, 60-80 ký tự)
2. Mô tả ngắn (2-3 câu, thu hút)
3. Mô tả chi tiết (150-200 từ):
   - Giới thiệu sản phẩm
   - Đặc điểm nổi bật
   - Chất liệu và chất lượng
   - Phong cách và cách phối đồ
   - Lợi ích cho khách hàng
4. Từ khóa SEO (5-7 từ khóa)

Yêu cầu:
- Giọng văn thân thiện, chuyên nghiệp
- Tự nhiên, không quá cứng nhắc
- Tích hợp từ khóa xu hướng một cách tự nhiên
- Tạo cảm giác muốn mua hàng

Trả lời theo định dạng JSON:
{
  "title": "...",
  "shortDescription": "...",
  "fullDescription": "...",
  "seoKeywords": ["...", "..."],
  "suggestedCategory": "..."
}`
    }
  }
};