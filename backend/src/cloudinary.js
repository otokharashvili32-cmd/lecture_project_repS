// Cloudinary configuration and setup
const cloudinary = require('cloudinary').v2

// Configure Cloudinary with environment variables
// Supports both standard naming and alternative naming conventions
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD,
  api_key: process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET,
})

// Verify configuration
const hasConfig = 
  (process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD) &&
  (process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_KEY) &&
  (process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET)

if (!hasConfig) {
  console.warn('⚠️  Warning: Cloudinary environment variables are not set. Image upload functionality will not work.')
  console.warn('   Required variables: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET')
} else {
  console.log('✅ Cloudinary configured successfully')
}

module.exports = cloudinary

