// Weather Widget Component - Enhanced Aesthetic Design
// Displays current weather for a specified city (default: Tbilisi)
// Uses OpenWeatherMap API (free tier)

import { useState, useEffect } from 'react'

function WeatherWidget() {
  // State to store weather data
  const [weather, setWeather] = useState(null)
  
  // State for loading indicator
  const [loading, setLoading] = useState(true)
  
  // State for error messages
  const [error, setError] = useState('')
  
  // Default city (can be changed)
  const [city, setCity] = useState('Tbilisi')
  const [showCityInput, setShowCityInput] = useState(false)

  // Fetch weather data when component loads or city changes
  useEffect(() => {
    fetchWeather()
  }, [city])

  // Function to fetch weather from OpenWeatherMap API
  const fetchWeather = async () => {
    setLoading(true)
    setError('')
    
    try {
      const apiKey = import.meta.env.VITE_WEATHER_API_KEY || 'demo_key'
      
      if (apiKey === 'demo_key') {
        setError('Please set VITE_WEATHER_API_KEY in your .env file')
        setLoading(false)
        return
      }

      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`
      const response = await fetch(url)

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('City not found. Please check the city name.')
        } else if (response.status === 401) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(`Invalid API key. Please check your VITE_WEATHER_API_KEY in .env file. ${errorData.message || 'The API key may not be activated yet.'}`)
        }
        throw new Error('Failed to fetch weather data')
      }

      const data = await response.json()

      setWeather({
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        city: data.name,
        country: data.sys.country,
        humidity: data.main.humidity,
        feelsLike: Math.round(data.main.feels_like),
      })
    } catch (err) {
      setError(err.message || 'Failed to load weather data')
      console.error('Weather fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const getWeatherIconUrl = (iconCode) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`
  }

  const capitalize = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  return (
    <div className="weather-widget-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <p className="section-label" style={{ margin: 0 }}>🌤️ Weather</p>
        <button
          onClick={() => setShowCityInput(!showCityInput)}
          style={{
            background: 'none',
            border: 'none',
            color: 'rgba(255, 255, 255, 0.7)',
            cursor: 'pointer',
            fontSize: '1.2rem',
            padding: '4px 8px',
          }}
          title="Change city"
        >
          ⚙️
        </button>
      </div>
      
      {/* City Input - Hidden by default */}
      {showCityInput && (
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                fetchWeather()
                setShowCityInput(false)
              }
            }}
            placeholder="Enter city name"
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              background: 'rgba(15, 23, 42, 0.4)',
              color: '#f9fafb',
              fontSize: '0.9rem',
            }}
          />
          <button
            onClick={() => {
              fetchWeather()
              setShowCityInput(false)
            }}
            style={{
              padding: '10px 18px',
              borderRadius: '12px',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.25)',
              color: '#f9fafb',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '600',
            }}
          >
            ✓
          </button>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'rgba(248, 250, 252, 0.7)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>⏳</div>
          <div>Loading weather...</div>
        </div>
      )}

      {error && !loading && (
        <div style={{ textAlign: 'center', padding: '20px', color: '#fca5a5' }}>
          <p style={{ fontSize: '0.9rem' }}>{error}</p>
        </div>
      )}

      {weather && !loading && !error && (
        <div>
          {/* Compact Display */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div>
              <div style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: '4px' }}>
                {weather.city}, {weather.country}
              </div>
              <div style={{ 
                fontSize: '2.5rem', 
                fontWeight: 'bold', 
                lineHeight: '1',
                background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                {weather.temperature}°
              </div>
            </div>
            {weather.icon && (
              <img
                src={getWeatherIconUrl(weather.icon)}
                alt={weather.description}
                style={{ width: '70px', height: '70px', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' }}
              />
            )}
          </div>

          {/* Description */}
          <div style={{ 
            fontSize: '0.95rem', 
            marginBottom: '12px',
            color: 'rgba(248, 250, 252, 0.9)',
            fontStyle: 'italic'
          }}>
            {capitalize(weather.description)}
          </div>

          {/* Additional Info */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-around',
            padding: '12px',
            background: 'rgba(15, 23, 42, 0.3)',
            borderRadius: '12px',
            fontSize: '0.85rem',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ opacity: 0.7 }}>Feels like</div>
              <div style={{ fontWeight: '600' }}>{weather.feelsLike}°</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ opacity: 0.7 }}>Humidity</div>
              <div style={{ fontWeight: '600' }}>{weather.humidity}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WeatherWidget
