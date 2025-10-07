const puppeteer = require('puppeteer');
const Trend = require('../models/Trend');

/**
 * Trend Crawler Service - Crawl xu hướng từ social media
 */
class TrendCrawlerService {
  constructor() {
    this.browser = null;
    this.isRunning = false;
  }

  /**
   * Khởi tạo browser
   */
  async initBrowser() {
    if (!this.browser) {
      console.log('🌐 Launching browser...');
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--disable-gpu'
        ]
      });
    }
    return this.browser;
  }

  /**
   * Đóng browser
   */
  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      console.log('🌐 Browser closed');
    }
  }

  /**
   * Crawl trends từ TikTok
   */
  async crawlTikTok(category = 'fashion', options = {}) {
    const startTime = Date.now();
    const errors = [];
    let itemsCollected = 0;

    try {
      console.log('🎵 Starting TikTok trend crawling...');

      const browser = await this.initBrowser();
      const page = await browser.newPage();

      // Set user agent
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      );

      // Mapping category to TikTok search terms
      const searchTerms = this.getCategorySearchTerms(category, 'tiktok');

      const allKeywords = [];
      const allHashtags = [];
      const popularPosts = [];

      // Crawl for each search term
      for (const term of searchTerms) {
        try {
          console.log(`  Searching for: ${term}`);

          // Navigate to TikTok search
          await page.goto(`https://www.tiktok.com/search?q=${encodeURIComponent(term)}`, {
            waitUntil: 'networkidle2',
            timeout: 30000
          });

          // Wait for content to load
          await page.waitForTimeout(3000);

          // Extract hashtags from page
          const hashtags = await page.evaluate(() => {
            const tags = [];
            const elements = document.querySelectorAll('a[href*="/tag/"]');
            elements.forEach(el => {
              const tag = el.textContent.trim();
              if (tag && tag.startsWith('#')) {
                tags.push(tag);
              }
            });
            return tags;
          });

          allHashtags.push(...hashtags);

          // Extract video titles and descriptions (keywords)
          const keywords = await page.evaluate(() => {
            const words = [];
            const titles = document.querySelectorAll('[data-e2e="search-card-desc"]');
            titles.forEach(el => {
              const text = el.textContent.trim();
              if (text) {
                words.push(text);
              }
            });
            return words;
          });

          allKeywords.push(...keywords);
          itemsCollected += hashtags.length + keywords.length;

          // Delay to avoid rate limiting
          await page.waitForTimeout(2000);

        } catch (error) {
          console.error(`  Error crawling term "${term}":`, error.message);
          errors.push(`TikTok - ${term}: ${error.message}`);
        }
      }

      await page.close();

      // Process and save results
      const processedData = this.processRawData(allKeywords, allHashtags);
      
      const trend = await this.saveTrend({
        platform: 'TikTok',
        category,
        keywords: processedData.keywords,
        hashtags: processedData.hashtags,
        popularPosts,
        crawlInfo: {
          method: 'scraping',
          duration: Math.floor((Date.now() - startTime) / 1000),
          itemsCollected,
          errors
        }
      });

      console.log('✅ TikTok crawling completed');

      return {
        success: true,
        data: trend
      };

    } catch (error) {
      console.error('❌ TikTok crawling failed:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Crawl trends từ Facebook
   */
  async crawlFacebook(category = 'fashion', options = {}) {
    const startTime = Date.now();
    const errors = [];
    let itemsCollected = 0;

    try {
      console.log('📘 Starting Facebook trend crawling...');

      const browser = await this.initBrowser();
      const page = await browser.newPage();

      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      );

      // Login to Facebook (if credentials provided)
      if (process.env.FACEBOOK_EMAIL && process.env.FACEBOOK_PASSWORD) {
        try {
          await this.loginFacebook(page);
        } catch (error) {
          console.warn('⚠️  Facebook login failed, continuing without login');
          errors.push(`Login failed: ${error.message}`);
        }
      }

      const searchTerms = this.getCategorySearchTerms(category, 'facebook');
      const allKeywords = [];
      const allHashtags = [];
      const popularPosts = [];

      // Crawl for each search term
      for (const term of searchTerms) {
        try {
          console.log(`  Searching for: ${term}`);

          // Navigate to Facebook search
          await page.goto(`https://www.facebook.com/search/posts/?q=${encodeURIComponent(term)}`, {
            waitUntil: 'networkidle2',
            timeout: 30000
          });

          await page.waitForTimeout(3000);

          // Scroll to load more content
          await this.autoScroll(page, 3);

          // Extract content
          const pageData = await page.evaluate(() => {
            const posts = [];
            const hashtags = [];
            
            // Extract posts
            const postElements = document.querySelectorAll('[data-ad-preview="message"]');
            postElements.forEach(el => {
              const text = el.textContent.trim();
              if (text) {
                posts.push(text);
                
                // Extract hashtags from post
                const hashtagMatches = text.match(/#[\w\u00C0-\u1EF9]+/g);
                if (hashtagMatches) {
                  hashtags.push(...hashtagMatches);
                }
              }
            });

            return { posts, hashtags };
          });

          allKeywords.push(...pageData.posts);
          allHashtags.push(...pageData.hashtags);
          itemsCollected += pageData.posts.length + pageData.hashtags.length;

          await page.waitForTimeout(2000);

        } catch (error) {
          console.error(`  Error crawling term "${term}":`, error.message);
          errors.push(`Facebook - ${term}: ${error.message}`);
        }
      }

      await page.close();

      // Process and save
      const processedData = this.processRawData(allKeywords, allHashtags);
      
      const trend = await this.saveTrend({
        platform: 'Facebook',
        category,
        keywords: processedData.keywords,
        hashtags: processedData.hashtags,
        popularPosts,
        crawlInfo: {
          method: 'scraping',
          duration: Math.floor((Date.now() - startTime) / 1000),
          itemsCollected,
          errors
        }
      });

      console.log('✅ Facebook crawling completed');

      return {
        success: true,
        data: trend
      };

    } catch (error) {
      console.error('❌ Facebook crawling failed:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Login to Facebook
   */
  async loginFacebook(page) {
    console.log('  Logging in to Facebook...');

    await page.goto('https://www.facebook.com/login', {
      waitUntil: 'networkidle2'
    });

    await page.type('#email', process.env.FACEBOOK_EMAIL);
    await page.type('#pass', process.env.FACEBOOK_PASSWORD);
    await page.click('button[name="login"]');

    await page.waitForNavigation({ waitUntil: 'networkidle2' });

    console.log('  ✅ Facebook login successful');
  }

  /**
   * Auto scroll page
   */
  async autoScroll(page, scrollCount = 3) {
    for (let i = 0; i < scrollCount; i++) {
      await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });
      await page.waitForTimeout(2000);
    }
  }

  /**
   * Get search terms based on category
   */
  getCategorySearchTerms(category, platform) {
    const terms = {
      fashion: [
        'thời trang', 'fashion trend', 'outfit', 'style',
        'áo thun', 'quần jean', 'streetwear', 'vintage'
      ],
      shoes: [
        'giày', 'sneaker', 'shoes', 'giày thể thao',
        'giày đẹp', 'giày trend'
      ],
      accessories: [
        'phụ kiện', 'accessories', 'túi xách', 'bag',
        'ví', 'thắt lưng'
      ]
    };

    return terms[category] || terms.fashion;
  }

  /**
   * Process raw crawled data
   */
  processRawData(rawKeywords, rawHashtags) {
    // Count keyword frequency
    const keywordMap = new Map();
    rawKeywords.forEach(text => {
      // Extract meaningful words (> 3 chars)
      const words = text.match(/[\w\u00C0-\u1EF9]{4,}/g) || [];
      words.forEach(word => {
        const lower = word.toLowerCase();
        keywordMap.set(lower, (keywordMap.get(lower) || 0) + 1);
      });
    });

    // Count hashtag frequency
    const hashtagMap = new Map();
    rawHashtags.forEach(tag => {
      const lower = tag.toLowerCase();
      hashtagMap.set(lower, (hashtagMap.get(lower) || 0) + 1);
    });

    // Convert to array and calculate scores
    const keywords = Array.from(keywordMap.entries())
      .map(([keyword, frequency]) => ({
        keyword,
        frequency,
        score: frequency * 10 // Simple scoring
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 50);

    const hashtags = Array.from(hashtagMap.entries())
      .map(([tag, count]) => ({
        tag,
        count,
        engagement: count * 5 // Estimated engagement
      }))
      .sort((a, b) => b.engagement - a.engagement)
      .slice(0, 30);

    return { keywords, hashtags };
  }

  /**
   * Save trend to database
   */
  async saveTrend(data) {
    const trend = new Trend({
      platform: data.platform,
      category: data.category,
      keywords: data.keywords,
      hashtags: data.hashtags,
      popularPosts: data.popularPosts || [],
      metrics: {
        totalPosts: data.keywords.length,
        totalEngagement: data.hashtags.reduce((sum, h) => sum + h.engagement, 0),
        trendingScore: 0
      },
      period: {
        start: new Date(),
        end: new Date()
      },
      crawlInfo: data.crawlInfo,
      status: 'active',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

    await trend.calculateTrendingScore();
    await trend.save();

    return trend;
  }

  /**
   * Get active trends
   */
  async getActiveTrends(platform, category, limit = 10) {
    try {
      const trends = await Trend.getActiveTrends(platform, category, limit);
      return {
        success: true,
        data: trends
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get top keywords
   */
  async getTopKeywords(platform, category, limit = 20) {
    try {
      const keywords = await Trend.getTopKeywords(platform, category, limit);
      return {
        success: true,
        data: keywords
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Cleanup expired trends
   */
  async cleanupExpired() {
    try {
      const count = await Trend.cleanupExpired();
      console.log(`🧹 Cleaned up ${count} expired trends`);
      return { success: true, count };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Schedule periodic crawling
   */
  startScheduledCrawling(interval = 24 * 60 * 60 * 1000) {
    if (this.isRunning) {
      console.log('⚠️  Scheduled crawling is already running');
      return;
    }

    this.isRunning = true;
    console.log(`⏰ Starting scheduled crawling (every ${interval / 1000 / 60 / 60} hours)`);

    this.crawlInterval = setInterval(async () => {
      console.log('🔄 Running scheduled trend crawling...');
      
      // Crawl TikTok
      await this.crawlTikTok('fashion');
      await this.sleep(5000);
      
      // Crawl Facebook
      await this.crawlFacebook('fashion');
      await this.sleep(5000);
      
      // Cleanup expired
      await this.cleanupExpired();
      
    }, interval);
  }

  /**
   * Stop scheduled crawling
   */
  stopScheduledCrawling() {
    if (this.crawlInterval) {
      clearInterval(this.crawlInterval);
      this.isRunning = false;
      console.log('⏹️  Scheduled crawling stopped');
    }
  }

  /**
   * Helper: Sleep
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new TrendCrawlerService();