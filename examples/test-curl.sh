#!/bin/bash

# Test API với cURL
# Chạy: bash examples/test-curl.sh

API_URL="http://localhost:5000/api"

echo "======================================"
echo "🧪 TESTING API WITH CURL"
echo "======================================"

# Test 1: Health Check
echo ""
echo "📍 Test 1: Health Check"
curl -s "$API_URL/health" | json_pp

# Test 2: Generate Description
echo ""
echo "📍 Test 2: Generate Description"
curl -s -X POST "$API_URL/products/generate-description" \
  -H "Content-Type: application/json" \
  -d '{
    "productName": "Áo thun nam basic",
    "category": "Áo thun",
    "brand": "Local Brand",
    "price": 199000,
    "attributes": {
      "color": ["Đen", "Trắng"],
      "size": ["M", "L", "XL"],
      "material": "Cotton"
    },
    "trendKeywords": ["streetwear", "minimalist"]
  }' | json_pp

# Test 3: Analyze Image (nếu có file test-image.jpg)
echo ""
echo "📍 Test 3: Analyze Image"
if [ -f "test-image.jpg" ]; then
  curl -s -X POST "$API_URL/products/analyze-image" \
    -F "image=@test-image.jpg" | json_pp
else
  echo "⚠️  Skipped: test-image.jpg not found"
fi

# Test 4: Get Products
echo ""
echo "📍 Test 4: Get Products"
curl -s "$API_URL/products?limit=5" | json_pp

# Test 5: Get Trends
echo ""
echo "📍 Test 5: Get Trends"
curl -s "$API_URL/trends?limit=5" | json_pp

# Test 6: Get Top Keywords
echo ""
echo "📍 Test 6: Get Top Keywords"
curl -s "$API_URL/trends/keywords?platform=TikTok&limit=10" | json_pp

# Test 7: Crawl TikTok (background task)
echo ""
echo "📍 Test 7: Crawl TikTok Trends"
curl -s -X POST "$API_URL/trends/crawl/tiktok" \
  -H "Content-Type: application/json" \
  -d '{"category": "fashion"}' | json_pp

echo ""
echo "======================================"
echo "✅ Tests completed!"
echo "======================================"