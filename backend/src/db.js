// Database connection helper for the backend.
// Uses the Neon Postgres URL directly (no .env, no localhost).

const { Pool } = require('pg')

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_LoXH6sEDa0OB@ep-dawn-paper-ahoclttc-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
})

async function initDb() {
  const client = await pool.connect()
  try {
    // For this learning project we reset the users table shape to a very simple form.
    await client.query('DROP TABLE IF EXISTS completed_subtasks;')
    await client.query('DROP TABLE IF EXISTS users;')

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR UNIQUE,
        username VARCHAR,
        password_hash VARCHAR,
        q1_answer TEXT,
        q2_answer TEXT,
        q3_answer TEXT,
        q4_answer TEXT,
        avatar TEXT,
        is_admin BOOLEAN DEFAULT FALSE
      );
    `)
    
    // Add is_admin column if it doesn't exist (for existing databases)
    try {
      await client.query(`
        ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
      `)
    } catch (error) {
      // Column might already exist, ignore error
      console.log('Admin column check:', error.message)
    }
    
    // Create website_images table to store hero background images
    await client.query(`
      CREATE TABLE IF NOT EXISTS website_images (
        id SERIAL PRIMARY KEY,
        image_url TEXT NOT NULL,
        image_type VARCHAR(50) DEFAULT 'hero',
        display_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `)
    
    // Insert default hero images if table is empty
    const existingImages = await client.query('SELECT COUNT(*) FROM website_images WHERE image_type = $1', ['hero'])
    if (existingImages.rows[0].count === '0') {
      await client.query(`
        INSERT INTO website_images (image_url, image_type, display_order) VALUES
        ('https://res.cloudinary.com/dzawh0g4q/image/upload/v1765204452/1000_F_116888023_WTwqpAMIcW4v526tnPm5w2EDG8K0eKq0_smwgiz.jpg', 'hero', 0),
        ('https://res.cloudinary.com/dzawh0g4q/image/upload/v1765204654/shutterstock_1012770097-min-scaled_jhijdp.jpg', 'hero', 1);
      `)
      console.log('Default hero images inserted')
    }
    await client.query(`
      CREATE TABLE IF NOT EXISTS completed_subtasks (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        label TEXT NOT NULL,
        completed_date DATE NOT NULL DEFAULT CURRENT_DATE
      );
    `)
    console.log('Database ready: users and completed_subtasks tables exist.')
  } catch (error) {
    console.error('Error initialising database', error)
  } finally {
    client.release()
  }
}

module.exports = {
  pool,
  initDb,
}


