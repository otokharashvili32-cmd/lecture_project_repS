import { useState, useEffect } from 'react'
import './App.css'

function App() {
  // Keep track of what the user types into the email box
  const [email, setEmail] = useState('sandro@gamil.com')
  // Let the user choose a username on signup
  const [username, setUsername] = useState('')
  // Keep track of the password text so we can pretend to submit it
  const [password, setPassword] = useState('1234')
  // Store validation error messages for the login fields
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  // Simple flag to show the Home screen after "logging in"
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  // Track the logged in user so we can send their email/answers to the backend
  const [currentUser, setCurrentUser] = useState(null)
  // Onboarding answers used to suggest tasks
  const [q1, setQ1] = useState('')
  const [q2, setQ2] = useState('')
  const [q3, setQ3] = useState('')
  const [q4, setQ4] = useState('')
  // Track which page of the dashboard is open (Home vs Profile)
  const [activePage, setActivePage] = useState('home')
  // Store how much money has been saved toward the main monthly task
  const [taskProgress, setTaskProgress] = useState({ saved: 3500, target: 10000 })
  // Allow users to create their own custom monthly widgets
  const [extraGoals, setExtraGoals] = useState([])
  // Track the state of each daily subtask
  const [subtasks, setSubtasks] = useState([
    { id: 'steps', label: 'Take 10,000 steps', emoji: '👟', done: false },
    { id: 'water', label: 'Drink 1 liter of water', emoji: '💧', done: false },
    { id: 'reading', label: 'Read a book for an hour', emoji: '📖', done: false },
    { id: 'gym', label: 'Do daily gym workout', emoji: '🏋️', done: false },
  ])
  // Simple text for adding a brand new subtask
  const [newSubtaskLabel, setNewSubtaskLabel] = useState('')
  // Manage the modal that updates progress values
  const [progressModal, setProgressModal] = useState({
    open: false,
    target: 'home',
    value: '',
  })
  // Manage the modal for adding brand new monthly widgets
  const [goalModal, setGoalModal] = useState({
    open: false,
    title: '',
    saved: '',
    target: '',
  })
  // Placeholder widgets that users can later turn into their own tasks
  const [customWidgets] = useState([
    {
      id: 'custom-1',
      title: 'Add your own win',
      description: 'Drop in a goal or habit you want to track.',
      icon: '✨',
    },
    {
      id: 'custom-2',
      title: 'Daily reminder',
      description: 'Use this slot for notes or affirmations.',
      icon: '📝',
    },
    {
      id: 'custom-3',
      title: 'Accountability buddy',
      description: 'Assign yourself a quick check-in task.',
      icon: '🤝',
    },
  ])
  // Snapshot of high-level stats for the profile page (will be loaded from backend)
  const [profileStats, setProfileStats] = useState({
    streak: 0,
    focusDays: 0,
    completionRate: 0,
  })
  // Previously completed wins to display on the profile page (loaded from backend)
  const [completedTasks, setCompletedTasks] = useState([])
  // Whether to show the onboarding overlay
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [onboardingError, setOnboardingError] = useState('')

  // This runs when the user presses "Log In"
  const handleLogin = async (event) => {
    event.preventDefault()
    setEmailError('')
    setPasswordError('')

    try {
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        // Try to read the error message from the backend
        let message = 'Incorrect email or password.'
        try {
          const data = await response.json()
          if (data && data.message) {
            message = data.message
          }
        } catch (error) {
          // ignore JSON errors and keep the default message
        }

        setEmailError(message)
        setPasswordError(message)
        return
      }

      const data = await response.json()
      const nameForMessage = data.user.username || data.user.email
      setCurrentUser(data.user)
      if (data.user.answers) {
        setQ1(data.user.answers.q1 || '')
        setQ2(data.user.answers.q2 || '')
        setQ3(data.user.answers.q3 || '')
        setQ4(data.user.answers.q4 || '')
      }
      const needsOnboarding =
        !data.user.answers ||
        !data.user.answers.q1 ||
        !data.user.answers.q2 ||
        !data.user.answers.q3 ||
        !data.user.answers.q4
      setShowOnboarding(needsOnboarding)
      alert(`Welcome back, ${nameForMessage}!`)
      setIsLoggedIn(true)
    } catch (error) {
      setEmailError('Could not reach the server. Is the backend running?')
    }
  }

  // This runs when the user presses "Sign Up"
  const handleSignup = async () => {
    setEmailError('')
    setPasswordError('')

    try {
      // Use the username the user typed. If empty, fall back to a simple one from the email.
      const baseFromEmail = email.split('@')[0] || 'user'
      const fallback =
        baseFromEmail.charAt(0).toUpperCase() + baseFromEmail.slice(1)
      const finalUsername = username.trim() || fallback

      const response = await fetch('http://localhost:3000/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, username: finalUsername, password }),
      })

      if (!response.ok) {
        let message = 'Could not sign you up.'
        try {
          const data = await response.json()
          if (data && data.message) {
            message = data.message
          }
        } catch (error) {
          // ignore JSON errors
        }

        setEmailError(message)
        return
      }

      const data = await response.json()
      const nameForMessage = data.user.username || data.user.email
      setCurrentUser(data.user)
      if (data.user.answers) {
        setQ1(data.user.answers.q1 || '')
        setQ2(data.user.answers.q2 || '')
        setQ3(data.user.answers.q3 || '')
        setQ4(data.user.answers.q4 || '')
      }
      const needsOnboarding =
        !data.user.answers ||
        !data.user.answers.q1 ||
        !data.user.answers.q2 ||
        !data.user.answers.q3 ||
        !data.user.answers.q4
      setShowOnboarding(needsOnboarding)
      alert(`Account created for ${nameForMessage}. You are now logged in.`)
      setIsLoggedIn(true)
    } catch (error) {
      setEmailError('Could not reach the server. Is the backend running?')
    }
  }

  // Log the user out and send them back to the login screen
  const handleLogout = () => {
    setIsLoggedIn(false)
    setActivePage('home')
    setCurrentUser(null)
    setUsername('')
    setQ1('')
    setQ2('')
    setQ3('')
    setQ4('')
    setPassword('')
  }

  // Flip the "done" value for a subtask when its checkbox is clicked
  const handleSubtaskToggle = (id) => {
    const previous = subtasks.find((task) => task.id === id)

    setSubtasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    )

    // If the task was not done before, and the user is logged in,
    // record the completion in the backend.
    if (previous && !previous.done && currentUser?.email) {
      fetch('http://localhost:3000/auth/subtasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser.email, label: previous.label }),
      }).catch(() => {
        // For now we silently ignore errors and keep the UI responsive.
      })
    }
  }

  // Remove a subtask completely
  const handleSubtaskRemove = (id) => {
    setSubtasks((current) => current.filter((task) => task.id !== id))
  }

  // Add a new subtask with a simple default emoji
  const handleSubtaskAdd = (event) => {
    event.preventDefault()
    const label = newSubtaskLabel.trim()
    if (!label) return

    setSubtasks((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        label,
        emoji: '⭐',
        done: false,
      },
    ])
    setNewSubtaskLabel('')
  }

  // Calculate how full the progress bar should be (capped at 100%)
  const progressPercent = Math.min(
    Math.round((taskProgress.saved / taskProgress.target) * 100),
    100
  )

  // Open the modal to edit the saved amount
  const openProgressModal = (target) => {
    const currentValue = taskProgress.saved

    setProgressModal({
      open: true,
      target,
      value: String(currentValue),
    })
  }

  // Close modal helper
  const closeProgressModal = () => {
    setProgressModal({ open: false, target: 'home', value: '' })
  }

  // Update the stored value when the modal form is submitted
  const handleProgressSubmit = (event) => {
    event.preventDefault()
    const nextValue = Number(progressModal.value)

    if (Number.isNaN(nextValue) || nextValue < 0) {
      return
    }

    setTaskProgress((current) => ({
      ...current,
      saved: Math.min(nextValue, current.target),
    }))

    closeProgressModal()
  }

  // Open modal to add a brand new monthly goal widget
  const openGoalModal = () => {
    setGoalModal({
      open: true,
      title: '',
      saved: '',
      target: '',
    })
  }

  const closeGoalModal = () => {
    setGoalModal({
      open: false,
      title: '',
      saved: '',
      target: '',
    })
  }

  const handleGoalSubmit = (event) => {
    event.preventDefault()
    const savedValue = Number(goalModal.saved)
    const targetValue = Number(goalModal.target)

    if (
      goalModal.title.trim() === '' ||
      Number.isNaN(savedValue) ||
      Number.isNaN(targetValue) ||
      targetValue <= 0 ||
      savedValue < 0
    ) {
      return
    }

    setExtraGoals((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        title: goalModal.title.trim(),
        saved: Math.min(savedValue, targetValue),
        target: targetValue,
      },
    ])

    closeGoalModal()
  }

  // Load profile stats and completed subtasks whenever the Profile tab is opened.
  useEffect(() => {
    if (!isLoggedIn || activePage !== 'profile' || !currentUser?.email) {
      return
    }

    const loadProfile = async () => {
      try {
        const response = await fetch(
          `http://localhost:3000/auth/profile?email=${encodeURIComponent(
            currentUser.email
          )}`
        )
        if (!response.ok) {
          return
        }
        const data = await response.json()

        setProfileStats({
          streak: data.streak,
          focusDays: data.totalDays,
          completionRate: data.totalCompleted,
        })

        setCompletedTasks(
          (data.recentSubtasks || []).map((task) => ({
            id: task.id,
            title: task.label,
            date: task.completed_date,
            emoji: '✅',
          }))
        )
      } catch {
        // ignore for now; UI will just show default stats
      }
    }

    loadProfile()
  }, [isLoggedIn, activePage, currentUser])

  // Build suggested tasks based on the onboarding answers we have for this user.
  const suggestedTasks = []
  const answers = currentUser?.answers

  if (answers) {
    if (answers.q1 === 'Health') {
      suggestedTasks.push(
        'Take a 20 minute walk',
        'Prepare a healthy snack',
        'Stretch for 10 minutes'
      )
    } else if (answers.q1 === 'Money') {
      suggestedTasks.push(
        'Review today’s spending',
        'Move $5 into savings',
        'Plan one money-saving habit for tomorrow'
      )
    } else if (answers.q1 === 'Learning') {
      suggestedTasks.push(
        'Read 10 pages of a book',
        'Watch a 15 minute tutorial',
        'Write down one thing you learned'
      )
    }

    if (answers.q2 === 'Less than 30 minutes') {
      suggestedTasks.push('Do one quick 10 minute focus block')
    } else if (answers.q2 === '30–60 minutes') {
      suggestedTasks.push('Schedule a 30 minute deep-focus session')
    } else if (answers.q2 === 'More than 60 minutes') {
      suggestedTasks.push('Block out a 60 minute no-distraction window')
    }
  }

  return (
    <div className="page">
      {/* Onboarding overlay shown the first time a user signs in without answers */}
      {isLoggedIn && showOnboarding && (
        <div className="onboarding-overlay">
          <div className="onboarding-card">
            <h2>Let&apos;s tune your focus</h2>
            <p className="onboarding-subtext">
              Answer a few quick questions so we can suggest tasks that fit you.
            </p>

            <div className="onboarding-questions">
              <label className="onboarding-field">
                <span>What do you want to focus on most?</span>
                <select value={q1} onChange={(e) => setQ1(e.target.value)} required>
                  <option value="">Select an option</option>
                  <option value="Health">Health</option>
                  <option value="Money">Money</option>
                  <option value="Learning">Learning</option>
                </select>
              </label>

              <label className="onboarding-field">
                <span>How much time can you give this each day?</span>
                <select value={q2} onChange={(e) => setQ2(e.target.value)} required>
                  <option value="">Select an option</option>
                  <option value="Less than 30 minutes">Less than 30 minutes</option>
                  <option value="30–60 minutes">30–60 minutes</option>
                  <option value="More than 60 minutes">More than 60 minutes</option>
                </select>
              </label>

              <label className="onboarding-field">
                <span>Do you enjoy moving your body?</span>
                <select value={q3} onChange={(e) => setQ3(e.target.value)} required>
                  <option value="">Select an option</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </label>

              <label className="onboarding-field">
                <span>When do you like to focus most?</span>
                <select value={q4} onChange={(e) => setQ4(e.target.value)} required>
                  <option value="">Select an option</option>
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </select>
              </label>
            </div>

            {onboardingError && (
              <p className="error" style={{ textAlign: 'left' }}>
                {onboardingError}
              </p>
            )}

            <div className="onboarding-actions">
              <button
                type="button"
                className="ghost-btn inline"
                onClick={() => setShowOnboarding(false)}
              >
                Skip for now
              </button>
              <button
                type="button"
                className="primary"
                onClick={async () => {
                  setOnboardingError('')

                  if (!currentUser?.email) {
                    setOnboardingError('Please log in again.')
                    return
                  }

                  if (!q1 || !q2 || !q3 || !q4) {
                    setOnboardingError('Please answer all four questions.')
                    return
                  }

                  try {
                    const response = await fetch(
                      'http://localhost:3000/auth/onboarding',
                      {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          email: currentUser.email,
                          q1,
                          q2,
                          q3,
                          q4,
                        }),
                      }
                    )

                    if (!response.ok) {
                      setOnboardingError('Could not save your answers.')
                      return
                    }

                    const data = await response.json()
                    setCurrentUser(data.user)
                    setShowOnboarding(false)
                  } catch {
                    setOnboardingError('Could not reach the server.')
                  }
                }}
              >
                Save answers
              </button>
            </div>
          </div>
        </div>
      )}
      {/* If the user has not logged in yet, show the login form */}
      {!isLoggedIn && (
        <>
          <h1>Daily Focus Dashboard</h1>

          <form className="card" onSubmit={handleLogin}>
            {/* Email input */}
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              {emailError && <p className="error">{emailError}</p>}
            </label>

            {/* Username input (used when signing up) */}
            <label className="field">
              <span>Username</span>
              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Pick a username"
              />
            </label>

            {/* Password input */}
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              {passwordError && <p className="error">{passwordError}</p>}
            </label>

            {/* Action buttons */}
            <button type="submit" className="primary">
              Log In
            </button>
            <button type="button" className="secondary" onClick={handleSignup}>
              Sign Up
            </button>
          </form>
        </>
      )}

      {/* Once the user logs in, swap the login form for the home dashboard */}
      {isLoggedIn && (
        <div className="home">
          {/* Slim top links row for quick actions */}
          <div className="home-top-links">
            <button type="button" className="link-btn">
              Help
            </button>
            <button type="button" className="link-btn">
              Settings
            </button>
            <button type="button" className="link-btn" onClick={handleLogout}>
              Log out
            </button>
          </div>

          {/* Navigation buttons to switch between pages */}
          <div className="page-switch">
            <button
              type="button"
              className={`page-btn ${activePage === 'home' ? 'active' : ''}`}
              onClick={() => setActivePage('home')}
            >
              Home
            </button>
            <button
              type="button"
              className={`page-btn ${activePage === 'profile' ? 'active' : ''}`}
              onClick={() => setActivePage('profile')}
            >
              Profile
            </button>
          </div>

          {/* Hero area with title */}
          <header className="home-hero">
            <div className="home-title">
              <p className="section-label">Welcome back</p>
              <h1>Daily Focus Dashboard</h1>
              <p className="hero-subtext">
                Keep stacking progress toward your main goal each day.
              </p>
            </div>
          </header>

          {activePage === 'home' && (
            <>
              {/* Monthly task card */}
              <section className="home-card">
                <p className="section-label">Monthly Task</p>
                <h2>Save up for a car</h2>
                <p className="subtext">
                  Stay consistent and keep adding to your goal.
                </p>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="progress-label">
                  ${taskProgress.saved.toLocaleString()} / $
                  {taskProgress.target.toLocaleString()}
                </p>
                <button
                  type="button"
                  className="ghost-btn inline"
                  onClick={() => openProgressModal('home')}
                >
                  Adjust progress
                </button>
              </section>

              {suggestedTasks.length > 0 && (
                <section className="home-card subtasks-card">
                  <p className="section-label">Suggested For You</p>
                  <div className="subtasks-list">
                    {suggestedTasks.map((task) => (
                      <div key={task} className="subtask-item">
                        <span className="emoji">💡</span>
                        <span className="subtask-text">{task}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Daily subtasks */}
              <section className="home-card subtasks-card">
                <p className="section-label">Daily Subtasks</p>
                <div className="subtasks-list">
                  {subtasks.map((task) => (
                    <label key={task.id} className="subtask-item">
                      <span className="emoji">{task.emoji}</span>
                      <span className="subtask-text">{task.label}</span>
                      <div className="subtask-actions">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => handleSubtaskToggle(task.id)}
                        />
                        <button
                          type="button"
                          className="link-btn small"
                          onClick={() => handleSubtaskRemove(task.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </label>
                  ))}
                </div>
                <form className="add-subtask" onSubmit={handleSubtaskAdd}>
                  <input
                    type="text"
                    placeholder="Add a new subtask..."
                    value={newSubtaskLabel}
                    onChange={(event) => setNewSubtaskLabel(event.target.value)}
                  />
                  <button type="submit" className="ghost-btn inline">
                    Add subtask
                  </button>
                </form>
              </section>

              {extraGoals.map((goal) => {
                const percent = Math.min(
                  Math.round((goal.saved / goal.target) * 100),
                  100
                )
                return (
                  <section key={goal.id} className="home-card">
                    <p className="section-label">Custom Goal</p>
                    <h2>{goal.title}</h2>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <p className="progress-label">
                      ${goal.saved.toLocaleString()} / $
                      {goal.target.toLocaleString()}
                    </p>
                    <button
                      type="button"
                      className="ghost-btn inline"
                      onClick={() =>
                        setExtraGoals((current) =>
                          current.filter((g) => g.id !== goal.id)
                        )
                      }
                    >
                      Remove goal
                    </button>
                  </section>
                )
              })}
            </>
          )}

          {activePage === 'profile' && (
            <>
              <section className="home-card profile-card">
                <p className="section-label">Your Progress</p>
                <h2>Keep the streak alive</h2>
                <p className="subtext">
                  Here is a snapshot of everything you&apos;ve accomplished recently.
                </p>

                <div className="summary-grid">
                  <div className="summary-card">
                    <p className="summary-label">Focus Streak</p>
                    <p className="summary-value">{profileStats.streak} days</p>
                  </div>
                  <div className="summary-card">
                    <p className="summary-label">Focus Days</p>
                    <p className="summary-value">{profileStats.focusDays}</p>
                  </div>
                  <div className="summary-card">
                    <p className="summary-label">Completion Rate</p>
                    <p className="summary-value">{profileStats.completionRate}%</p>
                  </div>
                </div>
              </section>

              <section className="home-card completed-card">
                <p className="section-label">Completed Tasks</p>
                <div className="completed-list">
                  {completedTasks.map((task) => (
                    <div key={task.id} className="completed-item">
                      <span className="completed-emoji">{task.emoji}</span>
                      <div>
                        <p className="completed-title">{task.title}</p>
                        <p className="completed-date">{task.date}</p>
                      </div>
                      <span className="badge">Done</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {/* Simple modal for editing progress values */}
      {progressModal.open && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleProgressSubmit}>
            <h3>Update progress</h3>
            <p>
              Enter the new saved amount for{' '}
              {progressModal.target === 'home'
                ? '“Save up for a car”'
                : '“Pay off credit card balance”'}
              .
            </p>
            <input
              type="number"
              min="0"
              value={progressModal.value}
              onChange={(event) =>
                setProgressModal((current) => ({
                  ...current,
                  value: event.target.value,
                }))
              }
              required
            />

            <div className="modal-actions">
              <button type="button" className="ghost-btn inline" onClick={closeProgressModal}>
                Cancel
              </button>
              <button type="submit" className="primary">
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal for creating a brand new monthly widget */}
      {goalModal.open && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleGoalSubmit}>
            <h3>Create custom goal</h3>
            <p>Fill in a title, saved amount, and target for this new goal.</p>

            <label className="field">
              <span>Title</span>
              <input
                type="text"
                value={goalModal.title}
                onChange={(event) =>
                  setGoalModal((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                required
              />
            </label>

            <label className="field">
              <span>Saved amount</span>
              <input
                type="number"
                min="0"
                value={goalModal.saved}
                onChange={(event) =>
                  setGoalModal((current) => ({
                    ...current,
                    saved: event.target.value,
                  }))
                }
                required
              />
            </label>

            <label className="field">
              <span>Target amount</span>
              <input
                type="number"
                min="1"
                value={goalModal.target}
                onChange={(event) =>
                  setGoalModal((current) => ({
                    ...current,
                    target: event.target.value,
                  }))
                }
                required
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="ghost-btn inline"
                onClick={closeGoalModal}
              >
                Cancel
              </button>
              <button type="submit" className="primary">
                Add goal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating action buttons */}
      {isLoggedIn && activePage === 'home' && (
        <button
          type="button"
          className="fab"
          onClick={openGoalModal}
          aria-label="Add home goal"
        >
          +
        </button>
      )}
    </div>
  )
}

export default App
