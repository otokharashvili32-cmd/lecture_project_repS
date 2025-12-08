# Widgets Setup Guide

This guide explains how to set up and use the Weather Widget and Pomodoro Timer widgets.

## ✅ What's Included

1. **WeatherWidget.jsx** - Displays current weather for any city
2. **PomodoroTimer.jsx** - 25-minute focus timer with start/pause/reset

Both widgets are already added to your dashboard and appear on the Home page!

## 🌤️ Weather Widget Setup

### Step 1: Get a Free API Key

1. Go to [OpenWeatherMap](https://openweathermap.org/api)
2. Click "Sign Up" (top right) to create a free account
3. After signing up, go to [API Keys](https://home.openweathermap.org/api_keys)
4. Click "Create" to generate a new API key
5. Copy your API key (it looks like: `abc123def456...`)

### Step 2: Add API Key to Environment

Create or edit the `.env` file in the `frontend/` folder and add:

```env
VITE_WEATHER_API_KEY=your_api_key_here
```

**Example:**
```env
VITE_WEATHER_API_KEY=abc123def456ghi789jkl012mno345pqr678
```

### Step 3: Restart Frontend Server

After adding the API key, restart your frontend server:

```bash
# Stop the server (Ctrl+C), then:
cd frontend
npm run dev
```

### Step 4: Use the Widget

- The weather widget appears on your Home dashboard
- Default city is **Tbilisi**
- You can change the city by typing in the input box and clicking "Update"
- Weather updates automatically when you change cities

## ⏰ Pomodoro Timer Widget

### No Setup Required!

The Pomodoro Timer works immediately - no API keys needed!

### How to Use

1. **Start Timer**: Click the "Start" button to begin a 25-minute countdown
2. **Pause**: Click "Pause" to temporarily stop the timer
3. **Resume**: Click "Resume" to continue from where you paused
4. **Reset**: Click "Reset" to return to 25:00
5. **Quick Presets**: Use the preset buttons (25, 15, 10, 5 minutes) to quickly change timer duration

### Features

- ⏱️ Visual countdown display
- 🔔 Beeps/alert when timer reaches zero
- 📱 Browser notifications (asks permission on first use)
- 🎨 Color changes when running (green) vs stopped (white)

## 📝 Adding Widgets to Dashboard

The widgets are already integrated! They appear on your Home page in this order:

1. Mini Challenge
2. Suggested Tasks
3. Daily Subtasks
4. Custom Goals
5. **Weather** (new)
6. **Pomodoro Timer** (new)

### Reordering Widgets

- You can drag and drop widgets to reorder them
- The order is automatically saved to your browser's local storage

### Removing Widgets

If you want to temporarily remove a widget from the dashboard:

1. Open your browser's Developer Console (F12)
2. Go to the "Application" tab (Chrome) or "Storage" tab (Firefox)
3. Find "Local Storage" → your site URL
4. Edit the `widgetOrder` value to remove `'weather'` or `'pomodoro'`

Or simply edit `frontend/src/App.jsx` and remove them from the default array on line 124.

## 🎨 Customization

### Change Default City for Weather

Edit `frontend/src/WeatherWidget.jsx` and change line 15:

```jsx
const [city, setCity] = useState('YourCityName') // Change 'Tbilisi' to your city
```

### Change Default Timer Duration

Edit `frontend/src/PomodoroTimer.jsx` and change line 13:

```jsx
const [minutes, setMinutes] = useState(30) // Change 25 to your preferred minutes
```

### Disable City Input (Fixed City Only)

If you want the weather widget to show only one city (no input box), edit `WeatherWidget.jsx` and comment out the city input section (around lines 80-95).

## 🐛 Troubleshooting

### Weather Widget Shows "Please set VITE_WEATHER_API_KEY"

- Make sure you created a `.env` file in the `frontend/` folder
- Check that the variable name starts with `VITE_` (required for Vite)
- Restart your frontend server after adding the key
- Make sure there are no spaces around the `=` sign

### Weather Widget Shows "Invalid API key"

- Verify your API key is correct
- Check that you copied the entire key (they're long!)
- Wait a few minutes after creating the key (sometimes it takes time to activate)
- Make sure you're using the correct API key from your OpenWeatherMap account

### Timer Doesn't Beep

- The beep uses browser audio APIs - some browsers may block audio until user interaction
- Try clicking "Start" first, then let it run
- If it still doesn't work, check your browser's audio settings
- Browser notifications will still work as a fallback

### Widgets Don't Appear

- Make sure you've restarted your frontend server
- Check the browser console for any errors (F12 → Console tab)
- Verify the widgets are in the `widgetOrder` array in `App.jsx`

## 📚 How the Code Works

### Weather Widget

1. Uses React `useState` to store weather data
2. Uses `useEffect` to fetch weather when component loads or city changes
3. Calls OpenWeatherMap API with fetch
4. Displays temperature, description, icon, and humidity
5. Handles loading and error states

### Pomodoro Timer

1. Uses `useState` to track minutes, seconds, and running state
2. Uses `useEffect` with `setInterval` for countdown
3. Clears interval when paused or reset
4. Plays audio beep using Web Audio API when timer completes
5. Shows browser notifications as backup

Both widgets are beginner-friendly with comments explaining each section!

---

Enjoy your new widgets! 🌤️⏰

