// Minimal Express server wiring for auth routes.

require('dotenv').config()

const express = require('express')
const cors = require('cors')
const { initDb } = require('./db')
const authRoutes = require('./routes/auth')
const uploadRoutes = require('./routes/upload')
const aiRoutes = require('./routes/ai')
const adminRoutes = require('./routes/admin')
const cloudinary = require('./cloudinary')

const app = express()
const PORT = 3000

// Allow JSON bodies and requests from the frontend
// Using a permissive CORS setup here to avoid port/origin issues during dev.
app.use(cors())
app.use(express.json())

// Mount auth routes under /auth
app.use('/auth', authRoutes)

// Mount upload routes under /upload
app.use('/upload', uploadRoutes)

// Mount AI routes under /api
app.use('/api', aiRoutes)

// Mount admin routes under /admin
app.use('/admin', adminRoutes)

// Public endpoint to get hero images (no auth required)
app.get('/api/hero-images', async (req, res) => {
  try {
    const { pool } = require('./db')
    const result = await pool.query(
      'SELECT image_url FROM website_images WHERE image_type = $1 ORDER BY display_order ASC',
      ['hero']
    )
    return res.json({ images: result.rows.map(row => row.image_url) })
  } catch (error) {
    console.error('Error fetching hero images:', error)
    // Return default images if database fails
    return res.json({
      images: [
        'https://res.cloudinary.com/dzawh0g4q/image/upload/v1765204452/1000_F_116888023_WTwqpAMIcW4v526tnPm5w2EDG8K0eKq0_smwgiz.jpg',
        'https://res.cloudinary.com/dzawh0g4q/image/upload/v1765204654/shutterstock_1012770097-min-scaled_jhijdp.jpg'
      ]
    })
  }
})

// Basic health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Start server and ensure DB is ready
app.listen(PORT, async () => {
  console.log(`Backend listening on http://localhost:${PORT}`)
  await initDb()
})
