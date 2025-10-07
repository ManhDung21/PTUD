/**
 * Sentiment Analysis Service
 * Phân tích cảm xúc và đánh giá từ reviews khách hàng
 */

const axios = require('axios');
const logger = require('../utils/logger');

class SentimentService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY;
    this.provider = process.env.SENTIMENT_PROVIDER || 'openai'; // openai, anthropic, local
  }

  /**
   * Phân tích sentiment từ reviews
   */
  async analyzeReviews(reviews, productInfo = {}) {
    try {
      if (!reviews || reviews.length === 0) {
        return {
          success: true,
          data: {
            overallSentiment: 'neutral',
            sentimentScore: 50,
            summary: 'Chưa có đánh giá nào',
            details: {}
          }
        };
      }

      // Phân tích từng review
      const reviewAnalyses = await Promise.all(
        reviews.map(review => this._analyzeSingleReview(review))
      );

      // Tổng hợp kết quả
      const aggregated = this._aggregateAnalyses(reviewAnalyses, productInfo);

      return {
        success: true,
        data: aggregated
      };

    } catch (error) {
      logger.error('Sentiment analysis error:', error.message);
      throw new Error(`Sentiment analysis failed: ${error.message}`);
    }
  }

  /**
   * Phân tích một review đơn lẻ
   */
  async _analyzeSingleReview(review) {
    try {
      const { text, rating, author, date } = review;

      if (this.provider === 'openai') {
        return await this._analyzeWithOpenAI(text, rating);
      } else if (this.provider === 'anthropic') {
        return await this._analyzeWithClaude(text, rating);
      } else {
        return this._analyzeLocally(text, rating);
      }

    } catch (error) {
      logger.error('Single review analysis error:', error.message);
      return {
        sentiment: 'neutral',
        score: 50,
        aspects: {},
        keywords: []
      };
    }
  }

  /**
   * Phân tích với OpenAI
   */
  async _analyzeWithOpenAI(text, rating) {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'Bạn là chuyên gia phân tích cảm xúc và đánh giá sản phẩm.'
            },
            {
              role: 'user',
              content: this._buildSentimentPrompt(text, rating)
            }
          ],
          temperature: 0.3,
          max_tokens: 500
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const result = response.data.choices[0].message.content;
      return this._parseSentimentResult(result);

    } catch (error) {
      logger.error('OpenAI sentiment analysis error:', error.message);
      throw error;
    }
  }

  /**
   * Phân tích với Claude
   */
  async _analyzeWithClaude(text, rating) {
    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: 'claude-3-haiku-20240307',
          max_tokens: 500,
          messages: [
            {
              role: 'user',
              content: this._buildSentimentPrompt(text, rating)
            }
          ]
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
          }
        }
      );

      const result = response.data.content[0].text;
      return this._parseSentimentResult(result);

    } catch (error) {
      logger.error('Claude sentiment analysis error:', error.message);
      throw error;
    }
  }

  /**
   * Phân tích locally (rule-based)
   */
  _analyzeLocally(text, rating) {
    const lowerText = text.toLowerCase();
    
    // Từ khóa tích cực
    const positiveKeywords = [
      'tốt', 'đẹp', 'chất lượng', 'hài lòng', 'thích', 'tuyệt',
      'xuất sắc', 'hoàn hảo', 'ưng ý', 'ok', 'ngon', 'đáng tiền'
    ];
    
    // Từ khóa tiêu cực
    const negativeKeywords = [
      'tệ', 'kém', 'xấu', 'thất vọng', 'không tốt', 'dở',
      'lỗi', 'hỏng', 'giả', 'kém chất lượng', 'không đáng'
    ];

    let positiveCount = 0;
    let negativeCount = 0;

    positiveKeywords.forEach(keyword => {
      if (lowerText.includes(keyword)) positiveCount++;
    });

    negativeKeywords.forEach(keyword => {
      if (lowerText.includes(keyword)) negativeCount++;
    });

    // Tính sentiment score
    let score = 50; // neutral
    
    if (rating) {
      score = (rating / 5) * 100;
    }
    
    score += (positiveCount * 10) - (negativeCount * 10);
    score = Math.max(0, Math.min(100, score));

    let sentiment = 'neutral';
    if (score >= 70) sentiment = 'positive';
    else if (score <= 30) sentiment = 'negative';

    return {
      sentiment,
      score,
      aspects: {
        quality: positiveCount > negativeCount ? 'positive' : 'negative',
        value: rating >= 4 ? 'positive' : 'negative'
      },
      keywords: [...positiveKeywords.filter(k => lowerText.includes(k)),
                  ...negativeKeywords.filter(k => lowerText.includes(k))]
    };
  }

  /**
   * Build sentiment analysis prompt
   */
  _buildSentimentPrompt(text, rating) {
    return `Phân tích cảm xúc và đánh giá chi tiết từ review sau:

REVIEW: "${text}"
RATING: ${rating ? rating + '/5 sao' : 'Không có'}

YÊU CẦU (trả về JSON format):
{
  "sentiment": "positive/neutral/negative",
  "score": 0-100,
  "confidence": 0-100,
  "aspects": {
    "quality": "positive/neutral/negative",
    "value": "positive/neutral/negative",
    "design": "positive/neutral/negative",
    "service": "positive/neutral/negative"
  },
  "keywords": ["từ khóa quan trọng"],
  "issues": ["vấn đề được đề cập (nếu có)"],
  "praises": ["điểm được khen (nếu có)"],
  "summary": "Tóm tắt ngắn gọn"
}

Trả về JSON hợp lệ.`;
  }

  /**
   * Parse sentiment result
   */
  _parseSentimentResult(result) {
    try {
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found');
      }

      return JSON.parse(jsonMatch[0]);

    } catch (error) {
      logger.error('Failed to parse sentiment result:', error.message);
      return {
        sentiment: 'neutral',
        score: 50,
        aspects: {},
        keywords: []
      };
    }
  }

  /**
   * Tổng hợp các phân tích
   */
  _aggregateAnalyses(analyses, productInfo) {
    const totalReviews = analyses.length;
    
    // Tính sentiment tổng thể
    const sentimentCounts = {
      positive: 0,
      neutral: 0,
      negative: 0
    };

    let totalScore = 0;
    const allKeywords = [];
    const allIssues = [];
    const allPraises = [];
    const aspectScores = {
      quality: [],
      value: [],
      design: [],
      service: []
    };

    analyses.forEach(analysis => {
      sentimentCounts[analysis.sentiment]++;
      totalScore += analysis.score || 50;
      
      if (analysis.keywords) {
        allKeywords.push(...analysis.keywords);
      }
      
      if (analysis.issues) {
        allIssues.push(...analysis.issues);
      }
      
      if (analysis.praises) {
        allPraises.push(...analysis.praises);
      }

      if (analysis.aspects) {
        Object.keys(analysis.aspects).forEach(aspect => {
          if (aspectScores[aspect]) {
            const value = analysis.aspects[aspect];
            const score = value === 'positive' ? 100 : value === 'negative' ? 0 : 50;
            aspectScores[aspect].push(score);
          }
        });
      }
    });

    // Tính overall sentiment
    const maxSentiment = Object.keys(sentimentCounts).reduce((a, b) => 
      sentimentCounts[a] > sentimentCounts[b] ? a : b
    );

    const avgScore = totalScore / totalReviews;

    // Tính aspect scores
    const aspectAverages = {};
    Object.keys(aspectScores).forEach(aspect => {
      if (aspectScores[aspect].length > 0) {
        const avg = aspectScores[aspect].reduce((a, b) => a + b, 0) / aspectScores[aspect].length;
        aspectAverages[aspect] = {
          score: Math.round(avg),
          sentiment: avg >= 70 ? 'positive' : avg <= 30 ? 'negative' : 'neutral'
        };
      }
    });

    // Đếm keywords phổ biến
    const keywordFrequency = {};
    allKeywords.forEach(keyword => {
      keywordFrequency[keyword] = (keywordFrequency[keyword] || 0) + 1;
    });

    const topKeywords = Object.entries(keywordFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([keyword, count]) => ({ keyword, count }));

    // Đếm issues phổ biến
    const issueFrequency = {};
    allIssues.forEach(issue => {
      issueFrequency[issue] = (issueFrequency[issue] || 0) + 1;
    });

    const topIssues = Object.entries(issueFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([issue, count]) => ({ issue, count, percentage: (count / totalReviews * 100).toFixed(1) }));

    // Đếm praises phổ biến
    const praiseFrequency = {};
    allPraises.forEach(praise => {
      praiseFrequency[praise] = (praiseFrequency[praise] || 0) + 1;
    });

    const topPraises = Object.entries(praiseFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([praise, count]) => ({ praise, count, percentage: (count / totalReviews * 100).toFixed(1) }));

    return {
      overallSentiment: maxSentiment,
      sentimentScore: Math.round(avgScore),
      totalReviews,
      sentimentDistribution: {
        positive: {
          count: sentimentCounts.positive,
          percentage: (sentimentCounts.positive / totalReviews * 100).toFixed(1)
        },
        neutral: {
          count: sentimentCounts.neutral,
          percentage: (sentimentCounts.neutral / totalReviews * 100).toFixed(1)
        },
        negative: {
          count: sentimentCounts.negative,
          percentage: (sentimentCounts.negative / totalReviews * 100).toFixed(1)
        }
      },
      aspectAnalysis: aspectAverages,
      topKeywords,
      topIssues,
      topPraises,
      summary: this._generateSummary(maxSentiment, avgScore, topIssues, topPraises, productInfo),
      recommendations: this._generateRecommendations(maxSentiment, avgScore, topIssues, aspectAverages)
    };
  }

  /**
   * Generate summary
   */
  _generateSummary(sentiment, score, topIssues, topPraises, productInfo) {
    const productName = productInfo.name || 'Sản phẩm';
    
    let summary = `${productName} nhận được đánh giá tổng thể ở mức ${sentiment === 'positive' ? 'tích cực' : sentiment === 'negative' ? 'tiêu cực' : 'trung bình'} với điểm số ${score.toFixed(0)}/100. `;

    if (topPraises.length > 0) {
      summary += `Khách hàng đánh giá cao về ${topPraises[0].praise}. `;
    }

    if (topIssues.length > 0) {
      summary += `Tuy nhiên, có ${topIssues[0].percentage}% khách hàng phản ánh về ${topIssues[0].issue}.`;
    }

    return summary;
  }

  /**
   * Generate recommendations
   */
  _generateRecommendations(sentiment, score, topIssues, aspectAverages) {
    const recommendations = [];

    if (score < 50) {
      recommendations.push('Cần cải thiện chất lượng sản phẩm ngay lập tức');
    }

    if (topIssues.length > 0) {
      topIssues.forEach(issue => {
        if (parseFloat(issue.percentage) > 20) {
          recommendations.push(`Ưu tiên xử lý vấn đề: ${issue.issue}`);
        }
      });
    }

    Object.keys(aspectAverages).forEach(aspect => {
      if (aspectAverages[aspect].score < 40) {
        recommendations.push(`Cải thiện ${aspect} của sản phẩm`);
      }
    });

    if (recommendations.length === 0) {
      recommendations.push('Duy trì chất lượng hiện tại và tiếp tục lắng nghe phản hồi khách hàng');
    }

    return recommendations;
  }

  /**
   * Check if service is configured
   */
  isConfigured() {
    return !!this.apiKey || this.provider === 'local';
  }

  /**
   * Get service info
   */
  getInfo() {
    return {
      service: 'Sentiment Analysis',
      provider: this.provider,
      configured: this.isConfigured()
    };
  }
}

module.exports = new SentimentService();