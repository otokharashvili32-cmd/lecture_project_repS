# Lecture Project - AI Integration Setup

This project includes a minimal AI integration feature that allows users to chat with an AI using text, images, or audio files.

## Project Structure

```
├── backend/          # Node.js + Express backend
│   └── src/
│       └── routes/
│           └── ai.js    # AI endpoint (/api/ai)
├── frontend/         # React frontend
│   └── src/
│       └── AIChat.jsx  # AI Chat component
└── README.md        # This file
```

## Prerequisites

- Node.js 18+ (for native fetch support)
- npm or yarn
- Cloudinary account (free tier works)
- OpenAI API key (or another AI provider API key)

## Setup Instructions

### 1. Install Dependencies

#### Backend
```bash
cd backend
npm install
```

#### Frontend
```bash
cd frontend
npm install
```

### 2. Configure Environment Variables

#### Backend (.env file in `backend/` directory)

Create a `.env` file in the `backend/` directory with the following variables:

```env
# Database (existing)
DATABASE_URL=your_database_url_here

# Cloudinary (existing)
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here

# AI Provider (NEW - Required for AI integration)
OPENAI_API_KEY=your_openai_api_key_here

# Optional: Specify which OpenAI model to use (defaults to gpt-3.5-turbo)
OPENAI_MODEL_NAME=gpt-3.5-turbo
```

**Where to get these values:**

1. **OPENAI_API_KEY**: 
   - Go to https://platform.openai.com/api-keys
   - Sign up or log in
   - Create a new API key
   - Copy and paste it into your `.env` file

2. **CLOUDINARY_CLOUD_NAME** and **CLOUDINARY_UPLOAD_PRESET**:
   - Go to https://cloudinary.com
   - Sign up for a free account
   - In your dashboard, you'll find your `cloud_name`
   - For unsigned uploads, go to Settings > Upload > Upload presets
   - Create a new unsigned preset and name it (e.g., "lecture_project_upload")
   - Copy the preset name for use in the frontend `.env`

#### Frontend (.env file in `frontend/` directory)

Create a `.env` file in the `frontend/` directory with the following variables:

```env
# Cloudinary configuration for unsigned uploads
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name_here
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset_name_here

# Backend API URL (optional, defaults to http://localhost:3000)
VITE_API_URL=http://localhost:3000
```

**Note:** Vite requires the `VITE_` prefix for environment variables to be exposed to the frontend.

### 3. Starting the Application

#### Start Backend Server

```bash
cd backend
npm run dev
```

The backend will start on `http://localhost:3000`

#### Start Frontend Development Server

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173` (or another port if 5173 is busy)

### 4. Using the AI Chat Component

To use the AI Chat component in your React app, import and render it:

```jsx
import AIChat from './AIChat'

function App() {
  return (
    <div>
      {/* Your other components */}
      <AIChat />
    </div>
  )
}
```

## How It Works

### Frontend (AIChat.jsx)

1. **Text Input**: User can type a message
2. **File Upload** (optional): User can upload an image or audio file
3. **Cloudinary Upload**: If a file is selected, it's uploaded to Cloudinary using an unsigned preset
4. **Backend Request**: The text (and/or Cloudinary URL) is sent to `/api/ai`
5. **Display Response**: The AI's reply is displayed below the form

### Backend (routes/ai.js)

1. **Receive Request**: Endpoint accepts `{ type, text?, url? }`
2. **Validate Input**: Checks that type is valid and at least text or url is provided
3. **Build Prompt**: Constructs a prompt based on the input type
4. **Call AI API**: Makes a request to OpenAI (or another provider) API
5. **Return Response**: Sends back `{ reply: "..." }`

## Testing Locally

### Test Text Input

1. Start both backend and frontend servers
2. Open `http://localhost:5173` in your browser
3. Type a message in the text box (e.g., "What is React?")
4. Click "Send to AI"
5. You should see the AI's response appear below

### Test Image Upload

1. Click "Choose File" and select an image
2. Optionally add text context (e.g., "What's in this image?")
3. Click "Send to AI"
4. The image will be uploaded to Cloudinary, then sent to the AI for analysis

### Test Audio Upload

1. Click "Choose File" and select an audio file
2. Optionally add text context
3. Click "Send to AI"
4. The audio will be uploaded to Cloudinary, then sent to the AI

## API Endpoint

### POST /api/ai

**Request Body:**
```json
{
  "type": "text" | "image" | "audio",
  "text": "optional text message",
  "url": "optional Cloudinary URL"
}
```

**Response:**
```json
{
  "reply": "AI's response text"
}
```

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/ai \
  -H "Content-Type: application/json" \
  -d '{"type": "text", "text": "Hello, how are you?"}'
```

## Troubleshooting

### "OPENAI_API_KEY is not set" error
- Make sure you've created a `.env` file in the `backend/` directory
- Check that `OPENAI_API_KEY` is set correctly
- Restart the backend server after adding environment variables

### "Cloudinary configuration missing" error
- Make sure you've created a `.env` file in the `frontend/` directory
- Check that `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` are set
- Restart the frontend development server after adding environment variables

### "Failed to upload file to Cloudinary" error
- Verify your Cloudinary credentials are correct
- Check that your upload preset is set to "Unsigned" in Cloudinary dashboard
- Ensure the file size is reasonable (Cloudinary free tier has limits)

### Node.js fetch not available
- Make sure you're using Node.js 18 or higher
- If using an older version, you can install `node-fetch` and import it in `backend/src/routes/ai.js`

## Customization

### Using a Different AI Provider

To use a different AI provider (e.g., Anthropic, Google Gemini), modify `backend/src/routes/ai.js`:

1. Change the `apiUrl` to your provider's endpoint
2. Adjust the request body format to match the provider's API
3. Parse the response according to the provider's format
4. Update the environment variable name if needed (e.g., `ANTHROPIC_API_KEY`)

### Changing the AI Model

Set the `OPENAI_MODEL_NAME` environment variable in `backend/.env`:
- `gpt-4` - More capable but slower and more expensive
- `gpt-3.5-turbo` - Faster and cheaper (default)
- `gpt-4-turbo` - Latest GPT-4 variant

## Security Notes

- Never commit `.env` files to version control
- Keep your API keys secure and private
- For production, use environment variables set by your hosting platform
- Consider implementing rate limiting for the AI endpoint
- Validate and sanitize user inputs before sending to AI

## License

ISC

