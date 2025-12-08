// Admin routes for managing website images
// Only accessible by admin users

const express = require('express')
const multer = require('multer')
const cloudinary = require('../cloudinary')
const { pool } = require('../db')

const router = express.Router()

// Configure multer for memory storage
const storage = multer.memoryStorage()
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for admin uploads
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'), false)
    }
  },
})

// Middleware to check if user is admin
const checkAdmin = async (req, res, next) => {
  try {
    // Get email from body, query, or headers
    const email = req.body.email || req.query.email || req.headers['x-user-email']

    if (!email) {
      return res.status(401).json({ message: 'Email is required to verify admin access.' })
    }

    const result = await pool.query(
      'SELECT is_admin FROM users WHERE email = $1 LIMIT 1;',
      [email]
    )

    const user = result.rows[0]
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    // Check admin status (handle both boolean and null/undefined)
    const isAdmin = user.is_admin === true || user.is_admin === 'true'
    
    if (!isAdmin) {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' })
    }

    // Attach user info to request for use in routes
    req.user = user
    next()
  } catch (error) {
    console.error('Error checking admin status:', error)
    return res.status(500).json({ message: 'Error verifying admin access.' })
  }
}

// GET /admin/images
// Get all website images (hero backgrounds, etc.)
router.get('/images', checkAdmin, async (req, res) => {
  try {
    const { type } = req.query
    let query = 'SELECT * FROM website_images'
    const params = []

    if (type) {
      query += ' WHERE image_type = $1'
      params.push(type)
    }

    query += ' ORDER BY display_order ASC, created_at DESC'

    const result = await pool.query(query, params)
    return res.json({ images: result.rows })
  } catch (error) {
    console.error('Error fetching website images:', error)
    return res.status(500).json({
      message: 'Failed to fetch images',
      detail: error.message,
    })
  }
})

// POST /admin/images
// Upload and add a new hero background image
router.post('/images', checkAdmin, upload.single('image'), async (req, res) => {
  try {
    const { email, image_type = 'hero' } = req.body

    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' })
    }

    // Upload to Cloudinary
    const cloudinaryResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'lecture_project/hero_images',
          resource_type: 'auto',
        },
        (error, result) => {
          if (error) {
            reject(error)
          } else {
            resolve(result)
          }
        }
      )
      uploadStream.end(req.file.buffer)
    })

    // Get current max display_order
    const maxOrderResult = await pool.query(
      'SELECT COALESCE(MAX(display_order), -1) as max_order FROM website_images WHERE image_type = $1',
      [image_type]
    )
    const nextOrder = maxOrderResult.rows[0].max_order + 1

    // Save to database
    const result = await pool.query(
      `INSERT INTO website_images (image_url, image_type, display_order)
       VALUES ($1, $2, $3)
       RETURNING *;`,
      [cloudinaryResult.secure_url, image_type, nextOrder]
    )

    return res.status(201).json({
      success: true,
      image: result.rows[0],
      message: 'Image uploaded and saved successfully',
    })
  } catch (error) {
    console.error('Error uploading admin image:', error)
    return res.status(500).json({
      message: 'Failed to upload image',
      detail: error.message,
    })
  }
})

// DELETE /admin/images/:id
// Delete a website image
router.delete('/images/:id', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { email } = req.body

    // Get image URL to delete from Cloudinary
    const imageResult = await pool.query(
      'SELECT image_url FROM website_images WHERE id = $1',
      [id]
    )

    if (imageResult.rows.length === 0) {
      return res.status(404).json({ message: 'Image not found' })
    }

    const imageUrl = imageResult.rows[0].image_url

    // Extract public_id from Cloudinary URL
    // URL format: https://res.cloudinary.com/cloud_name/image/upload/v123/public_id.jpg
    const urlParts = imageUrl.split('/')
    const publicIdWithExt = urlParts.slice(-2).join('/').split('.')[0]
    const publicId = `lecture_project/hero_images/${publicIdWithExt.split('/').pop()}`

    // Delete from Cloudinary
    try {
      await cloudinary.uploader.destroy(publicId)
    } catch (cloudinaryError) {
      console.warn('Error deleting from Cloudinary (continuing anyway):', cloudinaryError)
    }

    // Delete from database
    await pool.query('DELETE FROM website_images WHERE id = $1', [id])

    return res.json({ success: true, message: 'Image deleted successfully' })
  } catch (error) {
    console.error('Error deleting image:', error)
    return res.status(500).json({
      message: 'Failed to delete image',
      detail: error.message,
    })
  }
})

// PUT /admin/images/:id/order
// Update display order of images
router.put('/images/:id/order', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { display_order } = req.body

    if (display_order === undefined || display_order === null) {
      return res.status(400).json({ message: 'display_order is required' })
    }

    const result = await pool.query(
      'UPDATE website_images SET display_order = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [display_order, id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Image not found' })
    }

    return res.json({ success: true, image: result.rows[0] })
  } catch (error) {
    console.error('Error updating image order:', error)
    return res.status(500).json({
      message: 'Failed to update image order',
      detail: error.message,
    })
  }
})

module.exports = router

