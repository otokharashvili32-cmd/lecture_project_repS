// Routes for image uploads using Cloudinary

const express = require('express')
const multer = require('multer')
const cloudinary = require('../cloudinary')

const router = express.Router()

// Configure multer for memory storage (Cloudinary needs buffer)
const storage = multer.memoryStorage()
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'), false)
    }
  },
})

// Error handler for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large. Maximum size is 5MB.' })
    }
    return res.status(400).json({ message: `Upload error: ${err.message}` })
  }
  if (err) {
    return res.status(400).json({ message: err.message || 'File upload error' })
  }
  next()
}

// POST /upload/image
// Upload an image to Cloudinary and return the URL
router.post('/image', upload.single('image'), handleMulterError, async (req, res) => {
  try {
    // Check if Cloudinary is configured
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD
    const apiKey = process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_KEY
    const apiSecret = process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET
    
    if (!cloudName || cloudName === 'your_cloud_name_here' || !apiKey || !apiSecret) {
      console.error('Cloudinary configuration check failed:', {
        cloudName: cloudName ? 'set' : 'missing',
        apiKey: apiKey ? 'set' : 'missing',
        apiSecret: apiSecret ? 'set' : 'missing',
      })
      return res.status(500).json({
        message: 'Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file and restart the server.',
      })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' })
    }

    console.log('Uploading file to Cloudinary:', {
      filename: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    })

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'lecture_project', // Optional: organize uploads in a folder
          resource_type: 'auto', // Automatically detect image/video
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error)
            reject(error)
          } else {
            resolve(result)
          }
        }
      )
      uploadStream.end(req.file.buffer)
    })

    return res.json({
      success: true,
      url: result.secure_url,
      public_id: result.public_id,
      width: result.width,
      height: result.height,
    })
  } catch (error) {
    console.error('Error uploading image to Cloudinary:', error)
    
    // Provide more helpful error messages
    let errorMessage = 'Failed to upload image'
    if (error.message) {
      errorMessage = error.message
    } else if (error.http_code) {
      errorMessage = `Cloudinary error (${error.http_code}): ${error.message || 'Unknown error'}`
    }
    
    return res.status(500).json({
      message: errorMessage,
      detail: error.message || 'Unknown error occurred',
    })
  }
})

// DELETE /upload/image/:public_id
// Delete an image from Cloudinary
router.delete('/image/:public_id', async (req, res) => {
  try {
    const { public_id } = req.params
    const result = await cloudinary.uploader.destroy(public_id)
    
    if (result.result === 'ok') {
      return res.json({ success: true, message: 'Image deleted successfully' })
    } else {
      return res.status(404).json({ message: 'Image not found' })
    }
  } catch (error) {
    console.error('Error deleting image from Cloudinary:', error)
    return res.status(500).json({
      message: 'Failed to delete image',
      detail: error.message,
    })
  }
})

module.exports = router

