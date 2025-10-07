// ========================================
// CONFIGURATION
// ========================================

const API_BASE_URL = 'http://localhost:5000/api';
let selectedPlatform = 'tiktok';

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initParticles();
    initForms();
    initUpload();
    initPlatformSelector();
    initThemeToggle();
});

// ========================================
// NAVIGATION
// ========================================

function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show corresponding section
            const sectionId = link.dataset.section;
            const sections = document.querySelectorAll('.section');
            sections.forEach(s => s.classList.remove('active'));
            document.getElementById(sectionId).classList.add('active');
        });
    });
}

// ========================================
// BACKGROUND PARTICLES
// ========================================

function initParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 30;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 10 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

// ========================================
// FORM HANDLERS
// ========================================

function initForms() {
    // Product Description Generator Form
    const generatorForm = document.getElementById('generatorForm');
    generatorForm.addEventListener('submit', handleGeneratorSubmit);
    
    // Quality Analyzer Form
    const analyzerForm = document.getElementById('analyzerForm');
    analyzerForm.addEventListener('submit', handleAnalyzerSubmit);
    
    // Trend Crawler Form
    const trendForm = document.getElementById('trendForm');
    trendForm.addEventListener('submit', handleTrendSubmit);
}

// ========================================
// PRODUCT DESCRIPTION GENERATOR
// ========================================

async function handleGeneratorSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const price = document.getElementById('productPrice').value;
    const featuresText = document.getElementById('productFeatures').value;
    
    // Parse features
    const features = featuresText
        .split('\n')
        .map(f => f.trim())
        .filter(f => f.length > 0);
    
    const data = {
        name,
        category,
        price: parseInt(price),
        features
    };
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayGeneratorResult(result.data);
            showToast('✅ Tạo mô tả thành công!', 'success');
        } else {
            throw new Error(result.error || 'Có lỗi xảy ra');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('❌ ' + error.message, 'error');
        displayError('generatorOutput', error.message);
    } finally {
        showLoading(false);
    }
}

function displayGeneratorResult(data) {
    const output = document.getElementById('generatorOutput');
    
    output.innerHTML = `
        <div class="result-card">
            <div class="result-header">
                <h3 class="result-title">${data.name}</h3>
                <span class="result-badge">${data.category}</span>
            </div>
            <div class="result-content">
                <p><strong>💰 Giá:</strong> ${formatPrice(data.price)}</p>
                <br>
                <p><strong>📝 Mô tả AI:</strong></p>
                <p>${data.description || data.ai_description || 'Đang tạo mô tả...'}</p>
                ${data.features ? `
                    <br>
                    <p><strong>✨ Đặc điểm:</strong></p>
                    <ul style="margin-left: 1.5rem; margin-top: 0.5rem;">
                        ${data.features.map(f => `<li>${f}</li>`).join('')}
                    </ul>
                ` : ''}
            </div>
        </div>
    `;
    
    document.querySelector('.output-actions').style.display = 'flex';
}

// ========================================
// QUALITY ANALYZER
// ========================================

function initUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('imageUpload');
    
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });
    
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--neon-blue)';
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'var(--border-color)';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--border-color)';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            handleFileSelect();
        }
    });
}

function handleFileSelect() {
    const fileInput = document.getElementById('imageUpload');
    const file = fileInput.files[0];
    
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById('previewImage');
            preview.src = e.target.result;
            
            document.querySelector('.upload-placeholder').style.display = 'none';
            document.querySelector('.upload-preview').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

function removeImage() {
    document.getElementById('imageUpload').value = '';
    document.querySelector('.upload-placeholder').style.display = 'block';
    document.querySelector('.upload-preview').style.display = 'none';
}

async function handleAnalyzerSubmit(e) {
    e.preventDefault();
    
    const fileInput = document.getElementById('imageUpload');
    const productId = document.getElementById('analyzeProductId').value;
    
    if (!fileInput.files[0]) {
        showToast('⚠️ Vui lòng upload ảnh', 'warning');
        return;
    }
    
    const formData = new FormData();
    formData.append('image', fileInput.files[0]);
    if (productId) {
        formData.append('productId', productId);
    }
    
    showLoading(true);
    
    try {
        const endpoint = productId 
            ? `${API_BASE_URL}/quality/analyze/${productId}`
            : `${API_BASE_URL}/quality/analyze`;
            
        const response = await fetch(endpoint, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayAnalyzerResult(result.data);
            showToast('✅ Phân tích hoàn tất!', 'success');
        } else {
            throw new Error(result.error || 'Có lỗi xảy ra');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('❌ ' + error.message, 'error');
        displayError('analyzerOutput', error.message);
    } finally {
        showLoading(false);
    }
}

function displayAnalyzerResult(data) {
    const output = document.getElementById('analyzerOutput');
    
    const score = data.qualityScore || data.quality_score || 0;
    const sentiment = data.sentiment || 'neutral';
    const issues = data.issues || [];
    const recommendations = data.recommendations || [];
    
    output.innerHTML = `
        <div class="result-card">
            <div class="quality-score">
                <div class="score-circle">
                    ${score}
                </div>
                <div>
                    <h4>Điểm Chất Lượng</h4>
                    <p style="color: var(--text-muted);">Sentiment: ${getSentimentEmoji(sentiment)} ${sentiment}</p>
                </div>
            </div>
            
            ${issues.length > 0 ? `
                <div style="margin-top: 1.5rem;">
                    <h4 style="color: var(--neon-pink); margin-bottom: 0.75rem;">
                        <i class="fas fa-exclamation-triangle"></i> Vấn Đề Phát Hiện
                    </h4>
                    <ul style="margin-left: 1.5rem; color: var(--text-secondary);">
                        ${issues.map(issue => `<li>${issue}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
            
            ${recommendations.length > 0 ? `
                <div style="margin-top: 1.5rem;">
                    <h4 style="color: var(--neon-green); margin-bottom: 0.75rem;">
                        <i class="fas fa-lightbulb"></i> Đề Xuất Cải Thiện
                    </h4>
                    <ul style="margin-left: 1.5rem; color: var(--text-secondary);">
                        ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
        </div>
    `;
}

// ========================================
// TREND CRAWLER
// ========================================

function initPlatformSelector() {
    const platformBtns = document.querySelectorAll('.platform-btn');
    
    platformBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            platformBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedPlatform = btn.dataset.platform;
        });
    });
}

async function handleTrendSubmit(e) {
    e.preventDefault();
    
    const keyword = document.getElementById('trendKeyword').value;
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/trends/crawl/${selectedPlatform}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ keyword })
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayTrendResult([result.data]);
            showToast('✅ Tìm kiếm thành công!', 'success');
        } else {
            throw new Error(result.error || 'Có lỗi xảy ra');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('❌ ' + error.message, 'error');
        displayError('trendOutput', error.message);
    } finally {
        showLoading(false);
    }
}

async function getAllTrends() {
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/trends`);
        const result = await response.json();
        
        if (result.success) {
            displayTrendResult(result.data);
            showToast('✅ Đã tải tất cả trends!', 'success');
        } else {
            throw new Error(result.error || 'Có lỗi xảy ra');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('❌ ' + error.message, 'error');
        displayError('trendOutput', error.message);
    } finally {
        showLoading(false);
    }
}

function displayTrendResult(trends) {
    const output = document.getElementById('trendOutput');
    
    if (!trends || trends.length === 0) {
        output.innerHTML = `
            <div class="output-placeholder">
                <i class="fas fa-inbox"></i>
                <p>Không tìm thấy xu hướng nào</p>
            </div>
        `;
        return;
    }
    
    output.innerHTML = trends.map(trend => `
        <div class="trend-item">
            <div>
                <div class="trend-keyword">
                    <i class="fab fa-${trend.platform}"></i>
                    ${trend.keyword}
                </div>
                <div class="trend-stats">
                    <span>
                        <i class="fas fa-heart"></i>
                        ${formatNumber(trend.engagement || 0)}
                    </span>
                    <span>
                        <i class="fas fa-fire"></i>
                        Score: ${trend.trend_score || trend.trendScore || 0}
                    </span>
                </div>
            </div>
        </div>
    `).join('');
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.add('active');
    } else {
        overlay.classList.remove('active');
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function displayError(outputId, message) {
    const output = document.getElementById(outputId);
    output.innerHTML = `
        <div class="output-placeholder">
            <i class="fas fa-exclamation-circle" style="color: var(--neon-pink);"></i>
            <p style="color: var(--neon-pink);">${message}</p>
        </div>
    `;
}

function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
}

function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function getSentimentEmoji(sentiment) {
    const emojis = {
        positive: '😊',
        negative: '😞',
        neutral: '😐'
    };
    return emojis[sentiment] || '😐';
}

function copyToClipboard(elementId) {
    const element = document.getElementById(elementId);
    const text = element.innerText;
    
    navigator.clipboard.writeText(text).then(() => {
        showToast('✅ Đã copy vào clipboard!', 'success');
    }).catch(err => {
        showToast('❌ Không thể copy', 'error');
    });
}

function downloadText(elementId) {
    const element = document.getElementById(elementId);
    const text = element.innerText;
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'result.txt';
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('✅ Đã tải xuống!', 'success');
}

// ========================================
// THEME TOGGLE (DARK/LIGHT MODE)
// ========================================

function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    
    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
    }
    
    // Toggle theme on button click
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('light-mode');
        
        // Save theme preference
        if (body.classList.contains('light-mode')) {
            localStorage.setItem('theme', 'light');
            showToast('☀️ Đã chuyển sang Light Mode', 'success');
        } else {
            localStorage.setItem('theme', 'dark');
            showToast('🌙 Đã chuyển sang Dark Mode', 'success');
        }
    });
}