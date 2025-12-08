// Routes for authentication: signup, login, and listing users.
// Kept intentionally simple for learning.

const express = require('express')
const bcrypt = require('bcryptjs')
const { pool } = require('../db')

const router = express.Router()

// POST /auth/signup
// Create a new user with a hashed password.
router.post('/signup', async (req, res) => {
  const { email, username, password, q1, q2, q3, q4 } = req.body || {}

  if (!email || !username || !password) {
    return res
      .status(400)
      .json({ message: 'Email, username and password are required.' })
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO users (
         email,
         username,
         password_hash,
         q1_answer,
         q2_answer,
         q3_answer,
         q4_answer,
         avatar
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, username, q1_answer, q2_answer, q3_answer, q4_answer, avatar;`,
      [email, username, passwordHash, q1 || null, q2 || null, q3 || null, q4 || null, null]
    )

    const user = result.rows[0]
    if (!user) {
      return res.status(409).json({ message: 'Email is already registered.' })
    }

    return res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        isAdmin: user.is_admin || false,
        answers: {
          q1: user.q1_answer,
          q2: user.q2_answer,
          q3: user.q3_answer,
          q4: user.q4_answer,
        },
      },
    })
  } catch (error) {
    console.error('Error during signup', error)
    return res
      .status(500)
      .json({ message: 'Something went wrong on the server.', detail: error.message })
  }
})

// POST /auth/login
// Check email + password against stored hash.
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }

  try {
    const result = await pool.query(
      'SELECT id, email, username, password_hash, q1_answer, q2_answer, q3_answer, q4_answer, avatar, is_admin FROM users WHERE email = $1 LIMIT 1;',
      [email]
    )

    const user = result.rows[0]
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }

    const matches = await bcrypt.compare(password, user.password_hash)
    if (!matches) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        isAdmin: user.is_admin || false,
        answers: {
          q1: user.q1_answer,
          q2: user.q2_answer,
          q3: user.q3_answer,
          q4: user.q4_answer,
        },
      },
    })
  } catch (error) {
    console.error('Error during login', error)
    return res
      .status(500)
      .json({ message: 'Something went wrong on the server.', detail: error.message })
  }
})

// GET /auth/users
// Return a list of users without password hashes.
router.get('/users', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, username FROM users ORDER BY id ASC;'
    )
    return res.json({ users: result.rows })
  } catch (error) {
    console.error('Error fetching users', error)
    return res
      .status(500)
      .json({ message: 'Something went wrong on the server.', detail: error.message })
  }
})

// POST /auth/onboarding
// Save or update the four onboarding answers for a user.
router.post('/onboarding', async (req, res) => {
  const { email, q1, q2, q3, q4 } = req.body || {}

  if (!email || !q1 || !q2 || !q3 || !q4) {
    return res.status(400).json({
      message: 'Email and all four answers are required.',
    })
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET q1_answer = $1,
           q2_answer = $2,
           q3_answer = $3,
           q4_answer = $4
       WHERE email = $5
       RETURNING id, email, username, q1_answer, q2_answer, q3_answer, q4_answer;`,
      [q1, q2, q3, q4, email]
    )

    const user = result.rows[0]
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        answers: {
          q1: user.q1_answer,
          q2: user.q2_answer,
          q3: user.q3_answer,
          q4: user.q4_answer,
        },
      },
    })
  } catch (error) {
    console.error('Error saving onboarding answers', error)
    return res
      .status(500)
      .json({ message: 'Something went wrong on the server.', detail: error.message })
  }
})

// POST /auth/subtasks/complete
// Save a completed subtask for the current day.
router.post('/subtasks/complete', async (req, res) => {
  const { email, label } = req.body || {}

  if (!email || !label) {
    return res.status(400).json({ message: 'Email and label are required.' })
  }

  try {
    const userResult = await pool.query(
      'SELECT id FROM users WHERE email = $1 LIMIT 1;',
      [email]
    )
    const user = userResult.rows[0]

    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    await pool.query(
      `INSERT INTO completed_subtasks (user_id, label, completed_date)
       VALUES ($1, $2, CURRENT_DATE);`,
      [user.id, label]
    )

    return res.status(201).json({ message: 'Subtask completion saved.' })
  } catch (error) {
    console.error('Error saving completed subtask', error)
    return res
      .status(500)
      .json({ message: 'Something went wrong on the server.', detail: error.message })
  }
})

// GET /auth/profile?email=...
// Return streak and recent completed subtasks for the given user.
router.get('/profile', async (req, res) => {
  const email = req.query.email

  if (!email) {
    return res.status(400).json({ message: 'Email is required.' })
  }

  try {
    const userResult = await pool.query(
      'SELECT id, email, username FROM users WHERE email = $1 LIMIT 1;',
      [email]
    )
    const user = userResult.rows[0]

    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    const daysResult = await pool.query(
      `SELECT DISTINCT completed_date
       FROM completed_subtasks
       WHERE user_id = $1
       ORDER BY completed_date DESC;`,
      [user.id]
    )

    const recentResult = await pool.query(
      `SELECT id, label, completed_date
       FROM completed_subtasks
       WHERE user_id = $1
       ORDER BY completed_date DESC
       LIMIT 20;`,
      [user.id]
    )

    const dates = daysResult.rows.map((row) => row.completed_date)
    let streak = 0
    let totalDays = dates.length

    if (dates.length > 0) {
      const oneDayMs = 24 * 60 * 60 * 1000
      const normalize = (d) =>
        new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

      let currentDay = new Date()
      let currentTime = normalize(currentDay)

      const dateSet = new Set(dates.map((d) => normalize(d)))

      while (dateSet.has(currentTime)) {
        streak += 1
        currentTime -= oneDayMs
      }
    }

    const totalCompleted = recentResult.rowCount

    return res.json({
      user,
      streak,
      totalDays,
      totalCompleted,
      recentSubtasks: recentResult.rows,
    })
  } catch (error) {
    console.error('Error building profile', error)
    return res
      .status(500)
      .json({ message: 'Something went wrong on the server.', detail: error.message })
  }
})

// PATCH /auth/profile
// Update basic profile information for a user (display name and/or avatar).
router.patch('/profile', async (req, res) => {
  const { email, username, avatar } = req.body || {}

  if (!email) {
    return res.status(400).json({
      message: 'Email is required.',
    })
  }

  if (!username && !avatar) {
    return res.status(400).json({
      message: 'Nothing to update.',
    })
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET username = COALESCE($1, username),
           avatar = COALESCE($2, avatar)
       WHERE email = $3
       RETURNING id, email, username, q1_answer, q2_answer, q3_answer, q4_answer, avatar;`,
      [username || null, avatar || null, email]
    )

    const user = result.rows[0]
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        answers: {
          q1: user.q1_answer,
          q2: user.q2_answer,
          q3: user.q3_answer,
          q4: user.q4_answer,
        },
      },
    })
  } catch (error) {
    console.error('Error updating profile', error)
    return res
      .status(500)
      .json({ message: 'Something went wrong on the server.', detail: error.message })
  }
})

module.exports = router


