const cloudinary = require('../config/cloudinary');
const fs = require('fs');
const path = require('path');

/**
 * Uploads a local file to Cloudinary, falling back to serving locally if config is missing.
 * @param {string} filePath - Absolute path to the local file.
 * @returns {Promise<string>} - The file URL.
 */
const uploadFile = async (filePath) => {
  const isCloudinaryConfigured =
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET;

  if (isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.upload(filePath, {
        folder: 'skillswap',
        resource_type: 'auto'
      });
      // Delete local file since it was successfully uploaded to Cloudinary
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return result.secure_url;
    } catch (err) {
      console.error('Cloudinary upload error, falling back to local file path:', err);
    }
  }

  // Fallback: return static url path that Express serves
  const filename = path.basename(filePath);
  return `/uploads/${filename}`;
};

module.exports = { uploadFile };
