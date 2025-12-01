// Minimal Express server wiring for auth routes.

require('dotenv').config()

const express = require('express')
const cors = require('cors')
const { initDb } = require('./db')
const authRoutes = require('./routes/auth')

const app = express()
const PORT = 3000

// Allow JSON bodies and requests from the frontend
// Using a permissive CORS setup here to avoid port/origin issues during dev.
app.use(cors())
app.use(express.json())

// Mount auth routes under /auth
app.use('/auth', authRoutes)

// Basic health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Start server and ensure DB is ready
app.listen(PORT, async () => {
  console.log(`Backend listening on http://localhost:${PORT}`)
  await initDb()
})
