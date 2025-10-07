# 🤝 Contributing Guide

Cảm ơn bạn quan tâm đến việc đóng góp cho dự án! Tài liệu này sẽ hướng dẫn bạn cách contribute.

---

## 📋 Quy trình Contribute

### 1. Fork Repository

```bash
# Fork trên GitHub, sau đó clone
git clone https://github.com/your-username/PTUD.git
cd PTUD
```

### 2. Tạo Branch Mới

```bash
# Tạo branch cho feature/fix
git checkout -b feature/your-feature-name

# Hoặc cho bugfix
git checkout -b fix/bug-description
```

### 3. Develop & Test

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Test your changes
npm test
```

### 4. Commit Changes

```bash
# Stage changes
git add .

# Commit với message rõ ràng
git commit -m "feat: add new feature description"
```

**Commit Message Format:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting)
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

### 5. Push & Create Pull Request

```bash
# Push to your fork
git push origin feature/your-feature-name

# Tạo Pull Request trên GitHub
```

---

## 🎯 Areas to Contribute

### 🐛 Bug Fixes
- Fix existing issues
- Improve error handling
- Performance optimization

### ✨ New Features
- New AI models integration
- Additional platforms for trend crawling
- Enhanced description templates
- Multi-language support

### 📚 Documentation
- Improve README
- Add code comments
- Write tutorials
- Translate docs

### 🧪 Testing
- Write unit tests
- Integration tests
- E2E tests
- Performance tests

### 🎨 UI/UX (Frontend)
- Improve user interface
- Better user experience
- Responsive design
- Accessibility

---

## 📝 Code Style Guidelines

### JavaScript/Node.js

```javascript
// ✅ Good
async function processProduct(productData) {
  try {
    const result = await aiService.analyze(productData);
    return result;
  } catch (error) {
    logger.error('Processing failed:', error);
    throw error;
  }
}

// ❌ Bad
function processProduct(productData) {
  aiService.analyze(productData).then(result => {
    return result;
  }).catch(err => {
    console.log(err);
  });
}
```

### Naming Conventions

```javascript
// Variables & Functions: camelCase
const productName = 'Áo thun';
function generateDescription() {}

// Classes: PascalCase
class AIService {}

// Constants: UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 10485760;

// Private methods: _prefixed
function _internalHelper() {}
```

### File Structure

```javascript
// 1. Imports
const express = require('express');
const aiService = require('../services/aiService');

// 2. Constants
const MAX_RETRIES = 3;

// 3. Main code
class MyClass {
  // ...
}

// 4. Exports
module.exports = MyClass;
```

### Comments

```javascript
/**
 * Generate product description using AI
 * @param {Object} productData - Product information
 * @param {string} productData.name - Product name
 * @param {string} productData.category - Product category
 * @returns {Promise<Object>} Generated description
 */
async function generateDescription(productData) {
  // Implementation
}
```

---

## 🧪 Testing Guidelines

### Unit Tests

```javascript
// tests/services/aiService.test.js
const aiService = require('../../services/aiService');

describe('AIService', () => {
  describe('processProduct', () => {
    it('should process product successfully', async () => {
      const result = await aiService.processProduct({
        productName: 'Test Product',
        category: 'Test'
      });
      
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
    });

    it('should handle errors gracefully', async () => {
      await expect(
        aiService.processProduct({})
      ).rejects.toThrow();
    });
  });
});
```

### Integration Tests

```javascript
// tests/integration/api.test.js
const request = require('supertest');
const app = require('../../server');

describe('API Integration', () => {
  it('POST /api/products/generate-description', async () => {
    const response = await request(app)
      .post('/api/products/generate-description')
      .send({
        productName: 'Test Product',
        category: 'Test'
      });
    
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
```

---

## 📦 Adding New Dependencies

### Before Adding

1. Check if really needed
2. Check package size
3. Check maintenance status
4. Check security vulnerabilities

### How to Add

```bash
# Production dependency
npm install package-name

# Development dependency
npm install --save-dev package-name
```

### Update package.json

```json
{
  "dependencies": {
    "new-package": "^1.0.0"
  }
}
```

---

## 🔍 Code Review Checklist

### Before Submitting PR

- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] New tests added for new features
- [ ] Documentation updated
- [ ] No console.log() left in code
- [ ] Error handling implemented
- [ ] Performance considered
- [ ] Security implications reviewed

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How to test these changes

## Screenshots (if applicable)
Add screenshots here

## Checklist
- [ ] Code follows style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
```

---

## 🐛 Reporting Bugs

### Bug Report Template

```markdown
**Describe the bug**
A clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen

**Screenshots**
If applicable

**Environment:**
- OS: [e.g. Windows 11]
- Node.js version: [e.g. 18.0.0]
- Browser: [e.g. Chrome 120]

**Additional context**
Any other information
```

---

## 💡 Feature Requests

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
A clear description of the problem

**Describe the solution you'd like**
What you want to happen

**Describe alternatives you've considered**
Other solutions you've thought about

**Additional context**
Any other information, mockups, etc.
```

---

## 🎓 Learning Resources

### Node.js & Express
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)

### MongoDB
- [MongoDB University](https://university.mongodb.com/)
- [Mongoose Docs](https://mongoosejs.com/docs/guide.html)

### AI/ML
- [Hugging Face Course](https://huggingface.co/course)
- [Transformers Documentation](https://huggingface.co/docs/transformers)

### Testing
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest Guide](https://github.com/visionmedia/supertest)

---

## 🏆 Recognition

Contributors will be:
- Listed in README.md
- Mentioned in release notes
- Given credit in documentation

Top contributors may be invited to become maintainers!

---

## 📞 Getting Help

- **Questions:** Open a GitHub Discussion
- **Bugs:** Open a GitHub Issue
- **Chat:** Join our Discord (if available)
- **Email:** support@example.com

---

## 📜 Code of Conduct

### Our Pledge

We pledge to make participation in our project a harassment-free experience for everyone.

### Our Standards

**Positive behavior:**
- Using welcoming language
- Being respectful
- Accepting constructive criticism
- Focusing on what's best for the community

**Unacceptable behavior:**
- Harassment or discrimination
- Trolling or insulting comments
- Public or private harassment
- Publishing others' private information

### Enforcement

Violations may result in:
1. Warning
2. Temporary ban
3. Permanent ban

Report violations to: conduct@example.com

---

## 🙏 Thank You!

Every contribution, no matter how small, is valuable and appreciated!

**Happy Contributing! 🚀**