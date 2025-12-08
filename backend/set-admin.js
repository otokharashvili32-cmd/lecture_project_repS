// Script to set a user as admin
// Usage: node set-admin.js <email>

require('dotenv').config()
const { pool } = require('./src/db')

async function setAdmin(email) {
  if (!email) {
    console.error('Please provide an email address')
    console.log('Usage: node set-admin.js <email>')
    process.exit(1)
  }

  try {
    // Check if user exists
    const userResult = await pool.query(
      'SELECT id, email, username FROM users WHERE email = $1',
      [email]
    )

    if (userResult.rows.length === 0) {
      console.error(`User with email "${email}" not found.`)
      console.log('Please make sure the user has signed up first.')
      process.exit(1)
    }

    // Update user to admin
    const updateResult = await pool.query(
      'UPDATE users SET is_admin = TRUE WHERE email = $1 RETURNING id, email, username, is_admin',
      [email]
    )

    const user = updateResult.rows[0]
    console.log('✅ User set as admin successfully!')
    console.log(`   Email: ${user.email}`)
    console.log(`   Username: ${user.username}`)
    console.log(`   Admin Status: ${user.is_admin}`)
  } catch (error) {
    console.error('Error setting admin:', error)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

// Get email from command line arguments
const email = process.argv[2]
setAdmin(email)

