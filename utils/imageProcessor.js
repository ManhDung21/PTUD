const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

/**
 * Image Processing Utilities
 */

/**
 * Resize and optimize image
 */
async function optimizeImage(inputPath, options = {}) {
  const {
    maxWidth = 1920,
    maxHeight = 1920,
    quality = 80,
    format = 'jpeg'
  } = options;

  try {
    const outputPath = inputPath.replace(
      path.extname(inputPath),
      `-optimized.${format}`
    );

    await sharp(inputPath)
      .resize(maxWidth, maxHeight, {
        fit: 'inside',
        withoutEnlargement: true
      })
      .toFormat(format, { quality })
      .toFile(outputPath);

    return outputPath;

  } catch (error) {
    console.error('Error optimizing image:', error);
    throw error;
  }
}

/**
 * Create thumbnail
 */
async function createThumbnail(inputPath, size = 300) {
  try {
    const outputPath = inputPath.replace(
      path.extname(inputPath),
      '-thumb.jpg'
    );

    await sharp(inputPath)
      .resize(size, size, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 70 })
      .toFile(outputPath);

    return outputPath;

  } catch (error) {
    console.error('Error creating thumbnail:', error);
    throw error;
  }
}

/**
 * Get image metadata
 */
async function getImageMetadata(imagePath) {
  try {
    const metadata = await sharp(imagePath).metadata();
    return {
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
      size: metadata.size,
      hasAlpha: metadata.hasAlpha,
      orientation: metadata.orientation
    };
  } catch (error) {
    console.error('Error getting image metadata:', error);
    throw error;
  }
}

/**
 * Validate image
 */
async function validateImage(imagePath) {
  try {
    const metadata = await getImageMetadata(imagePath);
    
    const errors = [];

    // Check dimensions
    if (metadata.width < 200 || metadata.height < 200) {
      errors.push('Image too small (minimum 200x200px)');
    }

    if (metadata.width > 5000 || metadata.height > 5000) {
      errors.push('Image too large (maximum 5000x5000px)');
    }

    // Check file size
    const stats = fs.statSync(imagePath);
    const fileSizeMB = stats.size / (1024 * 1024);
    
    if (fileSizeMB > 10) {
      errors.push('File size too large (maximum 10MB)');
    }

    return {
      valid: errors.length === 0,
      errors,
      metadata
    };

  } catch (error) {
    return {
      valid: false,
      errors: ['Invalid image file'],
      metadata: null
    };
  }
}

/**
 * Convert image to base64
 */
function imageToBase64(imagePath) {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    return imageBuffer.toString('base64');
  } catch (error) {
    console.error('Error converting image to base64:', error);
    throw error;
  }
}

/**
 * Delete image file
 */
function deleteImage(imagePath) {
  try {
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting image:', error);
    return false;
  }
}

module.exports = {
  optimizeImage,
  createThumbnail,
  getImageMetadata,
  validateImage,
  imageToBase64,
  deleteImage
};