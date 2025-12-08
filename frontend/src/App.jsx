import { useState, useEffect } from 'react'
import './App.css'
import WeatherWidget from './WeatherWidget'
import PomodoroTimer from './PomodoroTimer'
import AdminPanel from './AdminPanel'

function App() {
  // Keep track of what the user types into the email box
  const [email, setEmail] = useState('sandro@gamil.com')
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
  // Track dark/light mode
  const [theme, setTheme] = useState('dark')
  // Track accent color theme
  const [accentTheme, setAccentTheme] = useState('default')
  // Track font style choice
  const [fontStyle, setFontStyle] = useState('default')
  // Track background phase based on time of day
  const [bgPhase, setBgPhase] = useState('morning')
  // Track current hero background image for rotation
  const [currentHeroImage, setCurrentHeroImage] = useState(0)
  // Hero background images from database (loaded dynamically)
  const [heroImages, setHeroImages] = useState([
    'https://res.cloudinary.com/dzawh0g4q/image/upload/v1765204452/1000_F_116888023_WTwqpAMIcW4v526tnPm5w2EDG8K0eKq0_smwgiz.jpg',
    'https://res.cloudinary.com/dzawh0g4q/image/upload/v1765204654/shutterstock_1012770097-min-scaled_jhijdp.jpg'
  ])
  
  // Load hero images from database when logged in
  useEffect(() => {
    if (isLoggedIn && currentUser) {
      fetchHeroImages()
    }
  }, [isLoggedIn, currentUser])

  // Function to fetch hero images from backend
  const fetchHeroImages = async () => {
    try {
      // Use public endpoint to get hero images
      const response = await fetch('http://localhost:3000/api/hero-images')
      if (response.ok) {
        const data = await response.json()
        if (data.images && data.images.length > 0) {
          setHeroImages(data.images)
        }
      }
    } catch (err) {
      console.log('Could not fetch images, using defaults:', err)
    }
  }
  
  // Function to handle image updates from admin panel
  const handleImagesUpdate = (newImages) => {
    setHeroImages(newImages)
    setCurrentHeroImage(0) // Reset to first image
  }
  // Track which page of the dashboard is open (Home vs Profile)
  const [activePage, setActivePage] = useState('home')
  // Store how much money has been saved toward the main monthly task
  const [taskProgress, setTaskProgress] = useState({ saved: 3500, target: 10000 })
  // Allow users to create their own custom monthly widgets
  const [extraGoals, setExtraGoals] = useState([])
  // Track the state of each daily subtask, including a simple priority tag and rating
  const [subtasks, setSubtasks] = useState([])
  // Simple text for adding a brand new subtask
  const [newSubtaskLabel, setNewSubtaskLabel] = useState('')
  // Priority choice for new subtasks
  const [newSubtaskPriority, setNewSubtaskPriority] = useState('medium')
  // Rating choice for new subtasks (1–5)
  const [newSubtaskRating, setNewSubtaskRating] = useState(3)
  // Emoji choice for new subtasks - good selection
  const subtaskEmojis = [
    '⭐', '✅', '🔥', '💧', '👟', '📚', '🧠', '🎵', '🌙', '🍀',
    '💪', '🎯', '🚀', '💡', '🎨', '🎭', '🏃', '🧘', '🍎', '☕',
    '📝', '🎪', '🌈', '🌟', '💎', '🎁', '🎉', '🏆', '🎸', '🎬',
    '🏋️', '🧗', '🏊', '🚴', '⛹️', '🤸', '🏌️', '🏄', '⛷️', '🎮',
    '🎲', '🎯', '🎳', '🏓', '🏸', '🍕', '🍔', '🍟', '🌮', '🥗',
    '🐱', '🐶', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
    '🌍', '🗺️', '⛰️', '🏔️', '🌋', '🏕️', '🏖️', '🌲', '🌳', '🌴',
    '🌷', '🌺', '🌻', '🌼', '🌸', '💐', '🌹', '🌿', '🍃', '🍁',
    '🎃', '🎄', '🎅', '🎁', '🎀', '🎊', '🎈', '🎉', '🔔', '🎶',
    '🎤', '🎧', '📻', '🎷', '🎺', '🎸', '🎻', '🎹', '🥁', '🎼',
    '🎨', '🖼️', '🎭', '🖌️', '🖍️', '✏️', '📝', '✒️', '🖊️', '🖋️',
    '📏', '📐', '✂️', '📌', '📍', '🔗', '🧰', '🔧', '🔨', '⚙️',
    '💊', '💉', '🧬', '🔬', '🧪', '🌡️', '🧹', '🧺', '🚽', '🚿',
    '🛁', '🛀', '🧼', '🧴', '🔑', '🚪', '🪑', '🛋️', '🛏️', '🧸',
    '🖼️', '🪞', '🪟', '🛍️', '🛒', '✉️', '📩', '📨', '📧', '💌',
    '📦', '🏷️', '📮', '📊', '📈', '📉', '📋', '📁', '📂', '🗂️',
  ]
  const [selectedSubtaskEmoji, setSelectedSubtaskEmoji] = useState('⭐')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  // Filter for which subtasks to show (by priority)
  const [subtaskFilter, setSubtaskFilter] = useState('all')
  // Whether the subtask filters row is visible
  const [showSubtaskFilters, setShowSubtaskFilters] = useState(false)
  // Filter for minimum rating (1–5, or "all")
  const [ratingFilter, setRatingFilter] = useState('all')
  // Search text to quickly find subtasks by name
  const [subtaskSearch, setSubtaskSearch] = useState('')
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
    totalCompleted: 0,
  })
  // Previously completed wins to display on the profile page (loaded from backend)
  const [completedTasks, setCompletedTasks] = useState([])
  // Whether to show the onboarding overlay
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [onboardingError, setOnboardingError] = useState('')
  // Quick confetti animation when a task is completed
  const [showConfetti, setShowConfetti] = useState(false)
  // Track which subtask is currently being dragged for reordering
  const [draggedSubtaskId, setDraggedSubtaskId] = useState(null)
  // Track widget order for drag and drop (home page)
  const [widgetOrder, setWidgetOrder] = useState(() => {
    const stored = localStorage.getItem('widgetOrder')
    const defaultOrder = ['weather', 'mini-challenge', 'suggested', 'subtasks', 'custom-goals']
    
    if (stored) {
      const parsed = JSON.parse(stored)
      // Ensure weather is in the order (add if missing)
      if (!parsed.includes('weather')) {
        parsed.unshift('weather') // Add to beginning
      }
      return parsed
    }
    return defaultOrder
  })
  // Track profile widget order for drag and drop
  const [profileWidgetOrder, setProfileWidgetOrder] = useState(() => {
    const stored = localStorage.getItem('profileWidgetOrder')
    return stored ? JSON.parse(stored) : ['profile', 'calendar', 'leaderboard', 'completed']
  })
  const [draggedWidgetId, setDraggedWidgetId] = useState(null)
  const [dragOverWidgetId, setDragOverWidgetId] = useState(null)
  const [draggedProfileWidgetId, setDraggedProfileWidgetId] = useState(null)
  const [dragOverProfileWidgetId, setDragOverProfileWidgetId] = useState(null)

  // Widget drag handlers
  const handleWidgetDragStart = (widgetId) => {
    setDraggedWidgetId(widgetId)
  }

  const handleWidgetDragOver = (event, widgetId) => {
    event.preventDefault()
    if (draggedWidgetId && draggedWidgetId !== widgetId) {
      setDragOverWidgetId(widgetId)
    }
  }

  const handleWidgetDragLeave = () => {
    setDragOverWidgetId(null)
  }

  const handleWidgetDrop = (targetWidgetId) => {
    if (!draggedWidgetId || draggedWidgetId === targetWidgetId) {
      setDraggedWidgetId(null)
      setDragOverWidgetId(null)
      return
    }

    setWidgetOrder((current) => {
      const currentIndex = current.indexOf(draggedWidgetId)
      const targetIndex = current.indexOf(targetWidgetId)
      if (currentIndex === -1 || targetIndex === -1) {
        setDraggedWidgetId(null)
        setDragOverWidgetId(null)
        return current
      }

      const updated = [...current]
      const [moved] = updated.splice(currentIndex, 1)
      updated.splice(targetIndex, 0, moved)
      return updated
    })

    setDraggedWidgetId(null)
    setDragOverWidgetId(null)
  }

  const handleWidgetDragEnd = () => {
    setDraggedWidgetId(null)
    setDragOverWidgetId(null)
  }
  // Helper function to get the current week's dates (Monday to Sunday)
  const getCurrentWeekDates = () => {
    const today = new Date()
    const day = today.getDay() // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const diff = today.getDate() - day + (day === 0 ? -6 : 1) // Adjust to Monday
    const monday = new Date(today.setDate(diff))
    
    const weekDates = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday)
      date.setDate(monday.getDate() + i)
      weekDates.push({
        dayName: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
        date: date.toISOString().slice(0, 10), // YYYY-MM-DD format
        dayNumber: date.getDate(),
        month: date.toLocaleString('default', { month: 'short' }),
        isToday: date.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10),
      })
    }
    return weekDates
  }

  // Calendar plan: which tasks are planned for which date (YYYY-MM-DD format)
  const [calendarPlan, setCalendarPlan] = useState({})
  const [draggedForCalendar, setDraggedForCalendar] = useState(null)
  const [currentWeekDates, setCurrentWeekDates] = useState(getCurrentWeekDates())
  // Mini-challenge: complete N subtasks today
  const [challengeDate, setChallengeDate] = useState(null)
  const [challengeCount, setChallengeCount] = useState(0)
  const challengeTarget = 5
  // Fold/unfold sections on the profile page
  const [showCompleted, setShowCompleted] = useState(true)
  const [showLeaderboard, setShowLeaderboard] = useState(true)
  // Fold/unfold customizations section in profile
  const [showCustomizations, setShowCustomizations] = useState(false)
  // Image upload state
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadError, setUploadError] = useState('')

  // Save widget order to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('widgetOrder', JSON.stringify(widgetOrder))
  }, [widgetOrder])

  // Save profile widget order to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('profileWidgetOrder', JSON.stringify(profileWidgetOrder))
  }, [profileWidgetOrder])

  // Profile widget drag handlers
  const handleProfileWidgetDragStart = (widgetId) => {
    setDraggedProfileWidgetId(widgetId)
  }

  const handleProfileWidgetDragOver = (event, widgetId) => {
    event.preventDefault()
    if (draggedProfileWidgetId && draggedProfileWidgetId !== widgetId) {
      setDragOverProfileWidgetId(widgetId)
    }
  }

  const handleProfileWidgetDragLeave = () => {
    setDragOverProfileWidgetId(null)
  }

  const handleProfileWidgetDrop = (targetWidgetId) => {
    if (!draggedProfileWidgetId || draggedProfileWidgetId === targetWidgetId) {
      setDraggedProfileWidgetId(null)
      setDragOverProfileWidgetId(null)
      return
    }

    setProfileWidgetOrder((current) => {
      const currentIndex = current.indexOf(draggedProfileWidgetId)
      const targetIndex = current.indexOf(targetWidgetId)
      if (currentIndex === -1 || targetIndex === -1) {
        setDraggedProfileWidgetId(null)
        setDragOverProfileWidgetId(null)
        return current
      }

      const updated = [...current]
      const [moved] = updated.splice(currentIndex, 1)
      updated.splice(targetIndex, 0, moved)
      return updated
    })

    setDraggedProfileWidgetId(null)
    setDragOverProfileWidgetId(null)
  }

  const handleProfileWidgetDragEnd = () => {
    setDraggedProfileWidgetId(null)
    setDragOverProfileWidgetId(null)
  }

  // Track the last date when tasks were reset
  const [lastResetDate, setLastResetDate] = useState(() => {
    const stored = localStorage.getItem('lastResetDate')
    return stored || new Date().toISOString().slice(0, 10)
  })

  // Auto-reset recurring subtasks each calendar day and update week dates
  useEffect(() => {
    const checkAndReset = () => {
      const today = new Date().toISOString().slice(0, 10)
      
      // Update week dates if we've moved to a new week
      setCurrentWeekDates(getCurrentWeekDates())

      // Reset recurring tasks if it's a new day
      if (lastResetDate !== today) {
        setSubtasks((current) =>
          current.map((task) => {
            if (!task.recurring) return task
            // Reset if it wasn't completed today
            if (task.lastCompletedOn !== today) {
              return { ...task, done: false, lastCompletedOn: null }
            }
            return task
          })
        )

        // Reset the mini-challenge counter at the start of each new day
        setChallengeDate(today)
        setChallengeCount(0)
        
        // Clear calendar plan items from past dates (older than 7 days)
        setCalendarPlan((current) => {
          const sevenDaysAgo = new Date()
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
          const cutoff = sevenDaysAgo.toISOString().slice(0, 10)
          
          const updated = { ...current }
          Object.keys(updated).forEach((date) => {
            if (date < cutoff) {
              delete updated[date]
            }
          })
          return updated
        })

        setLastResetDate(today)
        localStorage.setItem('lastResetDate', today)
      }
    }

    // Check immediately
    checkAndReset()

    // Check every minute to catch day changes
    const interval = setInterval(checkAndReset, 60000)

    return () => clearInterval(interval)
  }, [lastResetDate])
  // Profile editing state
  const [profileNameInput, setProfileNameInput] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  // Avatar selection
  const avatarChoices = ['😀', '🎯', '💪', '📚', '🧠', '🌟', '🚀', '🌈', '🐱', '🐉']

  // Apply theme to document root so CSS can react
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Apply accent theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentTheme)
  }, [accentTheme])

  // Apply font style choice to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-font', fontStyle)
  }, [fontStyle])

  // Rotate hero background images every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroImage((prev) => (prev + 1) % heroImages.length)
    }, 10000) // Change every 10 seconds (10000ms)

    return () => clearInterval(interval)
  }, [heroImages.length])

  // Update background phase (morning / afternoon / evening) over time
  useEffect(() => {
    const updatePhase = () => {
      const hour = new Date().getHours()
      let phase = 'morning'
      if (hour >= 12 && hour < 18) {
        phase = 'afternoon'
      } else if (hour >= 18 || hour < 5) {
        phase = 'evening'
      }
      setBgPhase(phase)
      document.documentElement.setAttribute('data-bg', phase)
    }

    updatePhase()
    const id = setInterval(updatePhase, 60_000)
    return () => clearInterval(id)
  }, [])

  // Keep the profile editing input in sync with the current user
  useEffect(() => {
    if (currentUser?.username) {
      setProfileNameInput(currentUser.username)
    } else {
      setProfileNameInput('')
    }
  }, [currentUser])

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
      // Create a simple username automatically from the email (part before "@")
      const baseFromEmail = email.split('@')[0] || 'user'
      const finalUsername =
        baseFromEmail.charAt(0).toUpperCase() + baseFromEmail.slice(1)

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
    setQ1('')
    setQ2('')
    setQ3('')
    setQ4('')
    setPassword('')
  }

  // When a subtask checkbox is clicked, mark it as completed
  // and send it to the backend. Completed tasks are hidden from the list.
  const handleSubtaskComplete = (id) => {
    const task = subtasks.find((t) => t.id === id)
    if (!task) return

    const today = new Date().toISOString().slice(0, 10)

    setSubtasks((current) =>
      current.map((t) =>
        t.id === id
          ? {
              ...t,
              done: true,
              lastCompletedOn: today,
            }
          : t
      )
    )

    // Count towards today&apos;s mini-challenge
    setChallengeDate((prev) => prev || today)
    setChallengeCount((count) => count + 1)

    if (currentUser?.email) {
      fetch('http://localhost:3000/auth/subtasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser.email, label: task.label }),
      }).catch(() => {
        // For now we silently ignore errors and keep the UI responsive.
      })
    }

    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 1200)
  }

  // Remove a subtask completely
  const handleSubtaskRemove = (id) => {
    setSubtasks((current) => current.filter((task) => task.id !== id))
  }

  // Allow subtasks to be reordered with simple drag-and-drop
  const handleSubtaskDragStart = (id) => {
    setDraggedSubtaskId(id)
  }

  const handleSubtaskDragOver = (event) => {
    event.preventDefault()
  }

  const handleSubtaskDrop = (targetId) => {
    if (!draggedSubtaskId || draggedSubtaskId === targetId) return

    setSubtasks((current) => {
      const currentIndex = current.findIndex((t) => t.id === draggedSubtaskId)
      const targetIndex = current.findIndex((t) => t.id === targetId)
      if (currentIndex === -1 || targetIndex === -1) return current

      const updated = [...current]
      const [moved] = updated.splice(currentIndex, 1)
      updated.splice(targetIndex, 0, moved)
      return updated
    })

    setDraggedSubtaskId(null)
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
        emoji: selectedSubtaskEmoji,
        done: false,
        priority: newSubtaskPriority,
        rating: newSubtaskRating,
        recurring: false,
      },
    ])
    setNewSubtaskLabel('')
    setNewSubtaskRating(3)
    setNewSubtaskPriority('medium')
    setSelectedSubtaskEmoji('⭐')
    setShowEmojiPicker(false)
  }

  // Decide which subtasks to show based on the current filters and search.
  // Completed tasks are hidden from this list.
  const visibleSubtasks = subtasks.filter((task) => {
    if (task.done) return false
    const matchesPriority =
      subtaskFilter === 'all' ? true : task.priority === subtaskFilter

    const matchesRating =
      ratingFilter === 'all'
        ? true
        : Number(task.rating || 0) >= Number(ratingFilter)

    const query = subtaskSearch.trim().toLowerCase()
    const matchesSearch =
      query === '' ? true : task.label.toLowerCase().includes(query)

    return matchesPriority && matchesRating && matchesSearch
  })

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

    const newGoalId = crypto.randomUUID()
    setExtraGoals((current) => [
      ...current,
      {
        id: newGoalId,
        title: goalModal.title.trim(),
        saved: Math.min(savedValue, targetValue),
        target: targetValue,
      },
    ])

    // Add the new goal to widget order if custom-goals is already in the order
    setWidgetOrder((current) => {
      if (current.includes('custom-goals')) {
        // Insert the new goal ID right after 'custom-goals'
        const index = current.indexOf('custom-goals')
        const updated = [...current]
        updated.splice(index + 1, 0, newGoalId)
        return updated
      }
      return current
    })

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
          totalCompleted: data.totalCompleted,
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

  // Simple leveling system and achievement badges based on profile stats
  const totalCompleted = profileStats.totalCompleted || 0
  const level = Math.floor(totalCompleted / 5) + 1
  const nextLevelAt = level * 5
  const levelProgress =
    nextLevelAt > 0 ? Math.min(100, (totalCompleted / nextLevelAt) * 100) : 0

  const badges = []
  if (totalCompleted >= 1) badges.push('First Task Done')
  if (totalCompleted >= 10) badges.push('10 Tasks Completed')
  if (totalCompleted >= 25) badges.push('Focus Pro (25+)')
  if (profileStats.streak >= 3) badges.push('3 Day Streak')
  if (profileStats.streak >= 7) badges.push('7 Day Streak')

  // Simple local leaderboard comparing this user to sample users
  const leaderboard = [
    {
      name: currentUser?.username || 'You',
      completed: totalCompleted,
      streak: profileStats.streak,
      isMe: true,
    },
    { name: 'Alex', completed: 28, streak: 5 },
    { name: 'Jamie', completed: 16, streak: 3 },
    { name: 'Riley', completed: 8, streak: 2 },
  ].sort((a, b) => b.completed - a.completed)

  // Save profile edits to the backend (currently username only)
  const handleProfileSave = async () => {
    setProfileMessage('')

    if (!currentUser?.email) {
      setProfileMessage('Please log in again.')
      return
    }

    const trimmed = profileNameInput.trim()
    const newName = trimmed || currentUser.username || ''

    try {
      const response = await fetch('http://localhost:3000/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser.email,
          username: newName,
        }),
      })

      if (!response.ok) {
        setProfileMessage('Could not update your profile.')
        return
      }

      const data = await response.json()
      setCurrentUser((prev) => ({
        ...(prev || {}),
        ...data.user,
      }))
      setProfileMessage('Profile updated.')
    } catch (error) {
      setProfileMessage('Could not reach the server.')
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

      {/* Small confetti burst when a task is completed */}
      {showConfetti && (
        <div className="confetti-overlay">
          {Array.from({ length: 30 }).map((_, index) => (
            <span key={index} className="confetti-piece" />
          ))}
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

          {/* Weather Widget - Top Right Corner */}
          {activePage === 'home' && (
            <div style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              zIndex: 1000,
              maxWidth: '320px',
              width: '100%',
            }}>
              <section
                className="home-card weather-widget"
                style={{
                  margin: 0,
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
                }}
              >
                <WeatherWidget />
              </section>
            </div>
          )}

          {/* Hero area with title */}
          <header 
            className="home-hero hero-image-rotation"
            style={{
              backgroundImage: `linear-gradient(rgba(43, 10, 78, 0.7), rgba(43, 10, 78, 0.7)), url(${heroImages[currentHeroImage]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              transition: 'background-image 1s ease-in-out'
            }}
          >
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
              {/* Render widgets in the specified order */}
              {widgetOrder.map((widgetId) => {
                if (widgetId === 'mini-challenge') {
                  return (
                    <section
                      key="mini-challenge"
                      className={`home-card mini-challenge-card draggable-widget ${
                        challengeCount >= challengeTarget ? 'completed' : 'active'
                      } ${draggedWidgetId === 'mini-challenge' ? 'dragging' : ''} ${
                        dragOverWidgetId === 'mini-challenge' ? 'drag-over' : ''
                      }`}
                      draggable
                      onDragStart={() => handleWidgetDragStart('mini-challenge')}
                      onDragOver={(e) => handleWidgetDragOver(e, 'mini-challenge')}
                      onDragLeave={handleWidgetDragLeave}
                      onDrop={() => handleWidgetDrop('mini-challenge')}
                      onDragEnd={handleWidgetDragEnd}
                    >
                      <div className="widget-drag-handle" title="Drag to reorder">
                        ⋮⋮
                      </div>
                <p className="section-label">Mini challenge</p>
                <h2>Complete {challengeTarget} subtasks today</h2>
                <p className="subtext">
                  Every small task you finish pushes you closer to your bigger goal.
                </p>
                <div className="progress-bar">
                  <div
                    className="progress-fill alt"
                    style={{
                      width: `${Math.min(
                        100,
                        (challengeCount / challengeTarget) * 100
                      )}%`,
                    }}
                  />
                </div>
                <p className="progress-label">
                  {Math.min(challengeCount, challengeTarget)} / {challengeTarget}{' '}
                  done today
                </p>
                    </section>
                  )
                }

                if (widgetId === 'suggested' && suggestedTasks.length > 0) {
                  return (
                    <section
                      key="suggested"
                      className={`home-card subtasks-card draggable-widget ${
                        draggedWidgetId === 'suggested' ? 'dragging' : ''
                      } ${dragOverWidgetId === 'suggested' ? 'drag-over' : ''}`}
                      draggable
                      onDragStart={() => handleWidgetDragStart('suggested')}
                      onDragOver={(e) => handleWidgetDragOver(e, 'suggested')}
                      onDragLeave={handleWidgetDragLeave}
                      onDrop={() => handleWidgetDrop('suggested')}
                      onDragEnd={handleWidgetDragEnd}
                    >
                      <div className="widget-drag-handle" title="Drag to reorder">
                        ⋮⋮
                      </div>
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
                  )
                }

                if (widgetId === 'subtasks') {
                  return (
                    <section
                      key="subtasks"
                      className={`home-card subtasks-card draggable-widget ${
                        draggedWidgetId === 'subtasks' ? 'dragging' : ''
                      } ${dragOverWidgetId === 'subtasks' ? 'drag-over' : ''}`}
                      draggable
                      onDragStart={() => handleWidgetDragStart('subtasks')}
                      onDragOver={(e) => handleWidgetDragOver(e, 'subtasks')}
                      onDragLeave={handleWidgetDragLeave}
                      onDrop={() => handleWidgetDrop('subtasks')}
                      onDragEnd={handleWidgetDragEnd}
                    >
                      <div className="widget-drag-handle" title="Drag to reorder">
                        ⋮⋮
                      </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', gap: '16px' }}>
                  <p className="section-label" style={{ margin: 0, flex: 1 }}>Daily Subtasks</p>
                  <div style={{ flexShrink: 0 }}>
                    <PomodoroTimer />
                  </div>
                </div>

                <button
                  type="button"
                  className="link-btn small"
                  onClick={() => setShowSubtaskFilters((open) => !open)}
                >
                  {showSubtaskFilters ? 'Hide filters' : 'Show filters'}
                </button>

                {showSubtaskFilters && (
                  <div className="subtask-filters">
                    <div className="subtask-filters-row">
                      <span className="subtask-filters-label">Priority:</span>
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'high', label: 'High' },
                        { id: 'medium', label: 'Medium' },
                        { id: 'low', label: 'Low' },
                      ].map((filter) => (
                        <button
                          key={filter.id}
                          type="button"
                          className={`filter-pill ${
                            subtaskFilter === filter.id ? 'active' : ''
                          }`}
                          onClick={() => setSubtaskFilter(filter.id)}
                        >
                          {filter.label}
                        </button>
                      ))}
                    </div>

                    <div className="subtask-filters-row">
                      <span className="subtask-filters-label">Rating at least:</span>
                      {['1', '2', '3', '4', '5'].map((value) => (
                        <button
                          key={value}
                          type="button"
                          className={`filter-pill ${
                            ratingFilter === value ? 'active' : ''
                          }`}
                          onClick={() =>
                            setRatingFilter((current) =>
                              current === value ? 'all' : value
                            )
                          }
                        >
                          {value}★
                        </button>
                      ))}
                    </div>

                    <div className="subtask-search-row">
                      <input
                        type="text"
                        className="subtask-search-input"
                        placeholder="Search subtasks..."
                        value={subtaskSearch}
                        onChange={(event) => setSubtaskSearch(event.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="subtasks-list">
                  {visibleSubtasks.map((task) => (
                    <label
                      key={task.id}
                      className="subtask-item"
                      draggable
                      onDragStart={() => handleSubtaskDragStart(task.id)}
                      onDragOver={handleSubtaskDragOver}
                      onDrop={() => handleSubtaskDrop(task.id)}
                    >
                      <span className="emoji">{task.emoji}</span>
                      <div className="subtask-main">
                        <span className="subtask-text">{task.label}</span>
                        <div className="subtask-meta">
                          <span
                            className={`priority-pill priority-${task.priority}`}
                          >
                            {task.priority === 'high'
                              ? 'High priority'
                              : task.priority === 'medium'
                                ? 'Medium priority'
                                : 'Low priority'}
                          </span>
                          <span className="rating-pill">
                            {'★'.repeat(task.rating || 0)}
                          </span>
                        </div>
                      </div>
                      <div className="subtask-actions">
                        <input
                          type="checkbox"
                          onChange={() => handleSubtaskComplete(task.id)}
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
                  <div className="add-subtask-row">
                    <input
                      type="text"
                      placeholder="Add a new subtask..."
                      value={newSubtaskLabel}
                      onChange={(event) => setNewSubtaskLabel(event.target.value)}
                      onFocus={() => setShowEmojiPicker(true)}
                    />
                    <button
                      type="button"
                      className="emoji-toggle-btn"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      aria-label="Toggle emoji picker"
                    >
                      {selectedSubtaskEmoji}
                    </button>
                  </div>
                  
                  {showEmojiPicker && (
                    <div className="emoji-picker-container">
                      <div className="emoji-picker">
                        {subtaskEmojis.map((emo) => (
                          <button
                            key={emo}
                            type="button"
                            className={`emoji-choice ${
                              selectedSubtaskEmoji === emo ? 'selected' : ''
                            }`}
                            onClick={() => {
                              setSelectedSubtaskEmoji(emo)
                              setShowEmojiPicker(false)
                            }}
                          >
                            <span>{emo}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="subtask-options-row">
                    <div className="priority-select-wrapper">
                      <label className="option-label">Priority</label>
                      <select
                        className="priority-select enhanced"
                        value={newSubtaskPriority}
                        onChange={(event) => setNewSubtaskPriority(event.target.value)}
                      >
                        <option value="high">🔥 High</option>
                        <option value="medium">⚡ Medium</option>
                        <option value="low">💤 Low</option>
                      </select>
                    </div>
                    <div className="rating-select-wrapper">
                      <label className="option-label">Importance</label>
                      <select
                        className="priority-select enhanced"
                        value={newSubtaskRating}
                        onChange={(event) =>
                          setNewSubtaskRating(Number(event.target.value))
                        }
                      >
                        <option value={5}>⭐⭐⭐⭐⭐ Critical</option>
                        <option value={4}>⭐⭐⭐⭐ Important</option>
                        <option value={3}>⭐⭐⭐ Moderate</option>
                        <option value={2}>⭐⭐ Low</option>
                        <option value={1}>⭐ Minimal</option>
                      </select>
                    </div>
                  </div>
                  
                  <button type="submit" className="ghost-btn inline">
                    Add subtask
                  </button>
                </form>
                    </section>
                  )
                }

                if (widgetId === 'custom-goals') {
                  return (
                    <div key="custom-goals">
                      {extraGoals.map((goal) => {
                const percent = Math.min(
                  Math.round((goal.saved / goal.target) * 100),
                  100
                )
                        return (
                          <section
                            key={goal.id}
                            className={`home-card draggable-widget ${
                              draggedWidgetId === goal.id ? 'dragging' : ''
                            } ${dragOverWidgetId === goal.id ? 'drag-over' : ''}`}
                            draggable
                            onDragStart={() => handleWidgetDragStart(goal.id)}
                            onDragOver={(e) => handleWidgetDragOver(e, goal.id)}
                            onDragLeave={handleWidgetDragLeave}
                            onDrop={() => handleWidgetDrop(goal.id)}
                            onDragEnd={handleWidgetDragEnd}
                          >
                            <div className="widget-drag-handle" title="Drag to reorder">
                              ⋮⋮
                            </div>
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
                            onClick={() => {
                              setExtraGoals((current) =>
                                current.filter((g) => g.id !== goal.id)
                              )
                              // Remove from widget order
                              setWidgetOrder((current) =>
                                current.filter((id) => id !== goal.id)
                              )
                            }}
                          >
                            Remove goal
                          </button>
                        </section>
                      )
                    })}
                    </div>
                  )
                }

                return null
              })}
            </>
          )}

          {activePage === 'profile' && (
            <>
              <div className="profile-layout">
              {/* Render profile widgets in the specified order */}
              {profileWidgetOrder.map((widgetId) => {
                if (widgetId === 'profile') {
                  return (
                    <div key="profile">
                      <section
                        className={`home-card profile-card draggable-widget ${
                          draggedProfileWidgetId === 'profile' ? 'dragging' : ''
                        } ${dragOverProfileWidgetId === 'profile' ? 'drag-over' : ''}`}
                        draggable
                        onDragStart={() => handleProfileWidgetDragStart('profile')}
                        onDragOver={(e) => handleProfileWidgetDragOver(e, 'profile')}
                        onDragLeave={handleProfileWidgetDragLeave}
                        onDrop={() => handleProfileWidgetDrop('profile')}
                        onDragEnd={handleProfileWidgetDragEnd}
                      >
                        <div className="widget-drag-handle" title="Drag to reorder">
                          ⋮⋮
                        </div>
                <p className="section-label">Your Profile</p>
                <div className="profile-header">
                  <div className="profile-avatar">
                    {currentUser?.avatar && currentUser.avatar.startsWith('http') ? (
                      <img
                        src={currentUser.avatar}
                        alt="Profile"
                        className="profile-avatar-image"
                      />
                    ) : (
                      <span>
                        {currentUser?.avatar ||
                          currentUser?.username?.[0]?.toUpperCase() ||
                          '🙂'}
                      </span>
                    )}
                  </div>
                  <div className="profile-header-text">
                    <h2>{currentUser?.username || 'Your name'}</h2>
                    <p className="subtext">
                      Email:{' '}
                      <span className="profile-email">{currentUser?.email}</span>
                    </p>
                  </div>
                </div>

                <div className="profile-edit">
                  <label className="field">
                    <span>Display name</span>
                    <input
                      type="text"
                      value={profileNameInput}
                      onChange={(e) => setProfileNameInput(e.target.value)}
                      placeholder="Update your display name"
                    />
                  </label>
                  {profileMessage && (
                    <p className="profile-message">{profileMessage}</p>
                  )}
                  <div className="onboarding-actions">
                    <button
                      type="button"
                      className="primary"
                      onClick={handleProfileSave}
                    >
                      Save profile
                    </button>
                  </div>
                </div>

                <div className="avatar-picker">
                  <p className="section-label">Choose an avatar</p>
                  
                  {/* Image upload option */}
                  <div className="avatar-upload-section">
                    <label className="avatar-upload-label">
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0]
                          if (!file) return

                          if (!currentUser?.email) {
                            setUploadError('Please log in again.')
                            return
                          }

                          setUploadingImage(true)
                          setUploadError('')

                          try {
                            // Upload to Cloudinary via backend
                            const formData = new FormData()
                            formData.append('image', file)

                            const uploadResponse = await fetch(
                              'http://localhost:3000/upload/image',
                              {
                                method: 'POST',
                                body: formData,
                              }
                            )

                            if (!uploadResponse.ok) {
                              let errorMessage = 'Upload failed'
                              try {
                                const errorData = await uploadResponse.json()
                                errorMessage = errorData.message || errorData.detail || errorMessage
                              } catch (e) {
                                errorMessage = `Server error: ${uploadResponse.status} ${uploadResponse.statusText}`
                              }
                              throw new Error(errorMessage)
                            }

                            const uploadData = await uploadResponse.json()
                            const imageUrl = uploadData.url

                            // Update profile with the image URL
                            const profileResponse = await fetch(
                              'http://localhost:3000/auth/profile',
                              {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  email: currentUser.email,
                                  avatar: imageUrl,
                                }),
                              }
                            )

                            if (!profileResponse.ok) {
                              throw new Error('Could not update profile')
                            }

                            const profileData = await profileResponse.json()
                            setCurrentUser((prev) => ({
                              ...(prev || {}),
                              ...profileData.user,
                            }))
                            setProfileMessage('Profile picture updated!')
                            setUploadError('')
                          } catch (error) {
                            setUploadError(error.message || 'Failed to upload image')
                            setProfileMessage('')
                          } finally {
                            setUploadingImage(false)
                            // Reset input
                            e.target.value = ''
                          }
                        }}
                        disabled={uploadingImage}
                      />
                      <div className="avatar-upload-button">
                        {uploadingImage ? (
                          <span>Uploading...</span>
                        ) : (
                          <>
                            <span>📷</span>
                            <span>Upload Photo</span>
                          </>
                        )}
                      </div>
                    </label>
                    {uploadError && (
                      <p className="error" style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                        {uploadError}
                      </p>
                    )}
                  </div>

                  {/* Display uploaded image if exists */}
                  {currentUser?.avatar && currentUser.avatar.startsWith('http') && (
                    <div className="avatar-uploaded-preview">
                      <img
                        src={currentUser.avatar}
                        alt="Profile"
                        className="avatar-uploaded-image"
                      />
                      <button
                        type="button"
                        className="avatar-remove-btn"
                        onClick={async () => {
                          if (!currentUser?.email) return
                          try {
                            const response = await fetch(
                              'http://localhost:3000/auth/profile',
                              {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  email: currentUser.email,
                                  avatar: null,
                                }),
                              }
                            )
                            if (response.ok) {
                              const data = await response.json()
                              setCurrentUser((prev) => ({
                                ...(prev || {}),
                                ...data.user,
                              }))
                              setProfileMessage('Avatar removed.')
                            }
                          } catch {
                            setProfileMessage('Could not remove avatar.')
                          }
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <div className="avatar-options">
                    {avatarChoices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        className={`avatar-option ${
                          currentUser?.avatar === choice ? 'selected' : ''
                        }`}
                        onClick={async () => {
                          if (!currentUser?.email) {
                            setProfileMessage('Please log in again.')
                            return
                          }
                          try {
                            setProfileMessage('')
                            const response = await fetch(
                              'http://localhost:3000/auth/profile',
                              {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  email: currentUser.email,
                                  avatar: choice,
                                }),
                              }
                            )
                            if (!response.ok) {
                              setProfileMessage('Could not update avatar.')
                              return
                            }
                            const data = await response.json()
                            setCurrentUser((prev) => ({
                              ...(prev || {}),
                              ...data.user,
                            }))
                            setProfileMessage('Profile updated.')
                          } catch {
                            setProfileMessage('Could not reach the server.')
                          }
                        }}
                      >
                        <span>{choice}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <hr className="profile-divider" />

                <p className="section-label">Your Progress</p>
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
                    <p className="summary-label">Completed Subtasks</p>
                    <p className="summary-value">
                      {profileStats.totalCompleted}
                    </p>
                  </div>
                </div>

                <div className="level-section">
                  <p className="section-label">Level & Badges</p>
                  <div className="level-row">
                    <div className="level-main">
                      <p className="summary-label">Level</p>
                      <p className="summary-value">Lv {level}</p>
                    </div>
                    <div className="level-progress">
                      <div className="level-bar">
                        <div
                          className="level-fill"
                          style={{ width: `${levelProgress}%` }}
                        />
                      </div>
                      <p className="level-caption">
                        {totalCompleted} / {nextLevelAt} tasks towards next level
                      </p>
                    </div>
                  </div>

                  {badges.length > 0 && (
                    <div className="badge-row">
                      {badges.map((badge) => (
                        <span key={badge} className="badge-chip">
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Customizations section - foldable */}
                <hr className="profile-divider" />
                <div className="customizations-section">
                  <button
                    type="button"
                    className="customizations-toggle"
                    onClick={() => setShowCustomizations(!showCustomizations)}
                  >
                    <span className="section-label">Customizations</span>
                    <span className="toggle-icon">{showCustomizations ? '▼' : '▶'}</span>
                  </button>
                  
                  {showCustomizations && (
                    <div className="customizations-content">
                      <div className="customization-group">
                        <label className="customization-label">Theme</label>
                        <button
                          type="button"
                          className="link-btn small"
                          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                        >
                          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                        </button>
                      </div>

                      <div className="customization-group">
                        <label className="customization-label">Color Theme</label>
                        <div className="accent-picker">
                          <button
                            type="button"
                            className={`accent-dot ${
                              accentTheme === 'default' ? 'active' : ''
                            }`}
                            onClick={() => setAccentTheme('default')}
                            aria-label="Purple theme"
                          />
                          <button
                            type="button"
                            className={`accent-dot ${
                              accentTheme === 'sunset' ? 'active' : ''
                            } sunset`}
                            onClick={() => setAccentTheme('sunset')}
                            aria-label="Sunset theme"
                          />
                          <button
                            type="button"
                            className={`accent-dot ${
                              accentTheme === 'forest' ? 'active' : ''
                            } forest`}
                            onClick={() => setAccentTheme('forest')}
                            aria-label="Forest theme"
                          />
                        </div>
                      </div>

                      <div className="customization-group">
                        <label className="customization-label">Font Style</label>
                        <div className="font-picker">
                          <button
                            type="button"
                            className={`font-pill ${fontStyle === 'default' ? 'active' : ''}`}
                            onClick={() => setFontStyle('default')}
                          >
                            Clean
                          </button>
                          <button
                            type="button"
                            className={`font-pill ${fontStyle === 'rounded' ? 'active' : ''}`}
                            onClick={() => setFontStyle('rounded')}
                          >
                            Soft
                          </button>
                          <button
                            type="button"
                            className={`font-pill ${fontStyle === 'mono' ? 'active' : ''}`}
                            onClick={() => setFontStyle('mono')}
                          >
                            Code
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                      </section>
                    </div>
                  )
                }

                if (widgetId === 'calendar') {
                  return (
                    <section
                      key="calendar"
                        className={`home-card calendar-card draggable-widget ${
                          draggedProfileWidgetId === 'calendar' ? 'dragging' : ''
                        } ${dragOverProfileWidgetId === 'calendar' ? 'drag-over' : ''}`}
                        draggable
                        onDragStart={() => handleProfileWidgetDragStart('calendar')}
                        onDragOver={(e) => handleProfileWidgetDragOver(e, 'calendar')}
                        onDragLeave={handleProfileWidgetDragLeave}
                        onDrop={() => handleProfileWidgetDrop('calendar')}
                        onDragEnd={handleProfileWidgetDragEnd}
                      >
                        <div className="widget-drag-handle" title="Drag to reorder">
                          ⋮⋮
                        </div>
                    <div className="card-header-row">
                      <p className="section-label">Plan in Calendar</p>
                    </div>
                    <p className="subtext">
                      Drag a subtask into a day to roughly plan your week.
                    </p>

                    <div className="calendar-grid">
                      <div className="calendar-column">
                        <p className="summary-label">Subtasks</p>
                        <div className="calendar-pool">
                          {subtasks.map((task) => (
                            <button
                              key={task.id}
                              type="button"
                              className="calendar-chip"
                              draggable
                              onDragStart={() =>
                                setDraggedForCalendar({
                                  id: task.id,
                                  label: task.label,
                                  emoji: task.emoji,
                                })
                              }
                            >
                              <span className="calendar-chip-emoji">{task.emoji}</span>
                              <span className="calendar-chip-text">{task.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="calendar-days">
                        {currentWeekDates.map((dayInfo) => (
                          <div
                            key={dayInfo.date}
                            className={`calendar-day ${dayInfo.isToday ? 'today' : ''}`}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={() => {
                              if (!draggedForCalendar) return
                              setCalendarPlan((current) => ({
                                ...current,
                                [dayInfo.date]: [
                                  ...(current[dayInfo.date] || []),
                                  {
                                    id: `${draggedForCalendar.id}-${Date.now()}`,
                                    label: draggedForCalendar.label,
                                    emoji: draggedForCalendar.emoji,
                                  },
                                ],
                              }))
                              setDraggedForCalendar(null)
                            }}
                          >
                            <p className="calendar-day-label">
                              {dayInfo.dayName}
                              <span className="calendar-date">
                                {dayInfo.dayNumber} {dayInfo.month}
                              </span>
                            </p>
                            <div className="calendar-day-body">
                              {(calendarPlan[dayInfo.date] || []).map((item) => (
                                <div key={item.id} className="calendar-chip small">
                                  <span className="calendar-chip-emoji">
                                    {item.emoji}
                                  </span>
                                  <span className="calendar-chip-text">
                                    {item.label}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                      </section>
                  )
                }

                if (widgetId === 'leaderboard') {
                  return (
                    <section
                      key="leaderboard"
                      className={`home-card completed-card leaderboard-card draggable-widget profile-widget ${
                        draggedProfileWidgetId === 'leaderboard' ? 'dragging' : ''
                      } ${dragOverProfileWidgetId === 'leaderboard' ? 'drag-over' : ''}`}
                      draggable
                      onDragStart={() => handleProfileWidgetDragStart('leaderboard')}
                      onDragOver={(e) => handleProfileWidgetDragOver(e, 'leaderboard')}
                      onDragLeave={handleProfileWidgetDragLeave}
                      onDrop={() => handleProfileWidgetDrop('leaderboard')}
                      onDragEnd={handleProfileWidgetDragEnd}
                    >
                      <div className="widget-drag-handle" title="Drag to reorder">
                        ⋮⋮
                      </div>
                    <div className="card-header-row">
                      <p className="section-label">Your Leaderboard</p>
                      <button
                        type="button"
                        className="link-btn small"
                        onClick={() => setShowLeaderboard((open) => !open)}
                      >
                        {showLeaderboard ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    {showLeaderboard && (
                      <div className="leaderboard-list">
                        {leaderboard.map((row, index) => (
                          <div
                            key={row.name}
                            className={`leaderboard-row ${row.isMe ? 'me' : ''}`}
                          >
                            <span className="leaderboard-rank">#{index + 1}</span>
                            <span className="leaderboard-name">{row.name}</span>
                            <span className="leaderboard-metric">
                              {row.completed} tasks
                            </span>
                            <span className="leaderboard-streak">
                              {row.streak} day streak
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    </section>
                  )
                }

                if (widgetId === 'completed') {
                  return (
                    <section
                      key="completed"
                      className={`home-card completed-card draggable-widget profile-widget ${
                        draggedProfileWidgetId === 'completed' ? 'dragging' : ''
                      } ${dragOverProfileWidgetId === 'completed' ? 'drag-over' : ''}`}
                      draggable
                      onDragStart={() => handleProfileWidgetDragStart('completed')}
                      onDragOver={(e) => handleProfileWidgetDragOver(e, 'completed')}
                      onDragLeave={handleProfileWidgetDragLeave}
                      onDrop={() => handleProfileWidgetDrop('completed')}
                      onDragEnd={handleProfileWidgetDragEnd}
                    >
                      <div className="widget-drag-handle" title="Drag to reorder">
                        ⋮⋮
                      </div>
                <div className="card-header-row">
                  <p className="section-label">Completed Tasks</p>
                  <button
                    type="button"
                    className="link-btn small"
                    onClick={() => setShowCompleted((open) => !open)}
                  >
                    {showCompleted ? 'Hide' : 'Show'}
                  </button>
                </div>
                {showCompleted && (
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
                )}
                    </section>
                  )
                }

                return null
              })}
              </div>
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

      {/* Admin Panel - Only visible to admin users */}
      {isLoggedIn && currentUser && (() => {
        const isAdmin = currentUser.isAdmin === true || currentUser.isAdmin === 'true'
        console.log('Admin check:', { isLoggedIn, hasUser: !!currentUser, isAdmin, user: currentUser }) // Debug
        return isAdmin
      })() && (
        <AdminPanel 
          currentUser={currentUser} 
          onImagesUpdate={handleImagesUpdate}
        />
      )}
    </div>
  )
}

export default App
