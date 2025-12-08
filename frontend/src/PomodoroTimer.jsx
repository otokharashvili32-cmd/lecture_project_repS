// Pomodoro Timer Component - Compact Foldable Design
// Circular widget with hourglass icon that expands when clicked

import { useState, useEffect, useRef } from 'react'

function PomodoroTimer() {
  const [minutes, setMinutes] = useState(25)
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setSeconds((prevSeconds) => {
          if (prevSeconds > 0) {
            return prevSeconds - 1
          } else {
            setMinutes((prevMinutes) => {
              if (prevMinutes > 0) {
                return prevMinutes - 1
              } else {
                handleTimerComplete()
                return 0
              }
            })
            return 59
          }
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, isPaused])

  const handleTimerComplete = () => {
    setIsRunning(false)
    setIsPaused(false)

    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      oscillator.type = 'sine'
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (err) {
      console.error('Audio not supported, using alert instead')
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Pomodoro Timer Complete!', {
        body: 'Time is up! Take a break.',
        icon: '⏰',
      })
    } else {
      alert('⏰ Time is up! Take a break.')
    }

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }

  const handleStart = () => {
    if (minutes === 0 && seconds === 0) {
      resetTimer()
    }
    setIsRunning(true)
    setIsPaused(false)
  }

  const handlePause = () => {
    setIsRunning(false)
    setIsPaused(true)
  }

  const resetTimer = () => {
    setMinutes(25)
    setSeconds(0)
    setIsRunning(false)
    setIsPaused(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
  }

  const formatTime = (mins, secs) => {
    const formattedMins = mins.toString().padStart(2, '0')
    const formattedSecs = secs.toString().padStart(2, '0')
    return `${formattedMins}:${formattedSecs}`
  }

  const setPreset = (mins) => {
    setMinutes(mins)
    setSeconds(0)
    setIsRunning(false)
    setIsPaused(false)
  }

  const totalSeconds = minutes * 60 + seconds
  const progress = minutes === 25 && seconds === 0 ? 0 : 1 - (totalSeconds / (25 * 60))

  return (
    <div className={`pomodoro-compact ${isExpanded ? 'expanded' : ''}`} style={{
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
    }}>
      {/* Compact Circular View */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="pomodoro-circle-button"
        style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          border: '3px solid rgba(255, 255, 255, 0.3)',
          background: isRunning 
            ? 'linear-gradient(135deg, #10b981, #059669)' 
            : 'linear-gradient(135deg, rgba(168, 85, 247, 0.3), rgba(99, 102, 241, 0.3))',
          color: '#fff',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.8rem',
          fontWeight: 'bold',
          transition: 'all 0.3s ease',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: isRunning ? '0 0 20px rgba(16, 185, 129, 0.5)' : '0 4px 12px rgba(0, 0, 0, 0.3)',
          flexShrink: 0,
        }}
      >
        {/* Progress Ring */}
        {isRunning && (
          <svg
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              transform: 'rotate(-90deg)',
            }}
          >
            <circle
              cx="50%"
              cy="50%"
              r="38"
              fill="none"
              stroke="rgba(255, 255, 255, 0.3)"
              strokeWidth="3"
            />
            <circle
              cx="50%"
              cy="50%"
              r="38"
              fill="none"
              stroke="#fff"
              strokeWidth="3"
              strokeDasharray={`${2 * Math.PI * 38}`}
              strokeDashoffset={`${2 * Math.PI * 38 * (1 - progress)}`}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
        )}
        
        <span style={{ fontSize: '1.8rem', marginBottom: '4px' }}>⏳</span>
        <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>
          {formatTime(minutes, seconds)}
        </span>
      </button>

      {/* Expanded View - Opens to the right */}
      {isExpanded && (
        <div className="pomodoro-expanded-content" style={{
          padding: '16px',
          background: 'rgba(15, 23, 42, 0.6)',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          minWidth: '280px',
          backdropFilter: 'blur(10px)',
        }}>
          <div style={{ marginBottom: '16px' }}>
            <div style={{
              fontSize: '1.8rem',
              fontWeight: 'bold',
              fontFamily: 'monospace',
              letterSpacing: '2px',
              color: isRunning ? '#86efac' : '#f9fafb',
              marginBottom: '4px',
              transition: 'color 0.3s ease',
            }}>
              {formatTime(minutes, seconds)}
            </div>
            <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
              {isRunning && !isPaused && '⏱️ Running...'}
              {isPaused && '⏸️ Paused'}
              {!isRunning && !isPaused && 'Ready'}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
            {!isRunning && !isPaused && (minutes !== 25 || seconds !== 0) ? (
              <button
                onClick={handleStart}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                ▶️ Start
              </button>
            ) : isRunning && !isPaused ? (
              <button
                onClick={handlePause}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  background: '#f59e0b',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                ⏸️ Pause
              </button>
            ) : (
              <button
                onClick={handleStart}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                ▶️ Resume
              </button>
            )}

            <button
              onClick={resetTimer}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '12px',
                fontSize: '0.95rem',
                fontWeight: '600',
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#f9fafb',
                cursor: 'pointer',
              }}
            >
              🔄 Reset
            </button>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {[25, 15, 10, 5].map((mins) => (
              <button
                key={mins}
                onClick={() => setPreset(mins)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  background: minutes === mins ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#f9fafb',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PomodoroTimer
