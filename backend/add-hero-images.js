// Script to add hero images to the database
require('dotenv').config()
const { pool } = require('./src/db')

const images = [
  'https://res.cloudinary.com/dzawh0g4q/image/upload/v1765205582/6-Health-Benefits-of-Playing-Sports-1024x683_w92wuy.jpg',
  'https://res.cloudinary.com/dzawh0g4q/image/upload/v1765205559/meditation-2_yqgyov.jpg'
]

async function addHeroImages() {
  try {
    for (const imageUrl of images) {
      // Check if image already exists
      const existing = await pool.query(
        'SELECT id FROM website_images WHERE image_url = $1',
        [imageUrl]
      )

      if (existing.rows.length > 0) {
        console.log(`⏭️  Image already exists: ${imageUrl}`)
        continue
      }

      // Get current max display_order
      const maxOrderResult = await pool.query(
        'SELECT COALESCE(MAX(display_order), -1) as max_order FROM website_images WHERE image_type = $1',
        ['hero']
      )
      const nextOrder = maxOrderResult.rows[0].max_order + 1

      // Insert image
      const result = await pool.query(
        `INSERT INTO website_images (image_url, image_type, display_order)
         VALUES ($1, $2, $3)
         RETURNING id, image_url, display_order;`,
        [imageUrl, 'hero', nextOrder]
      )

      console.log(`✅ Added image ${nextOrder + 1}: ${imageUrl}`)
    }

    // Show all current hero images
    const allImages = await pool.query(
      'SELECT id, image_url, display_order FROM website_images WHERE image_type = $1 ORDER BY display_order ASC',
      ['hero']
    )
    
    console.log(`\n📸 Total hero images: ${allImages.rows.length}`)
    allImages.rows.forEach((img, idx) => {
      console.log(`   ${idx + 1}. Order ${img.display_order}: ${img.image_url}`)
    })
  } catch (error) {
    console.error('Error adding images:', error)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

addHeroImages()

