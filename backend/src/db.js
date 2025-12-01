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
        avatar TEXT
      );
    `)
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


