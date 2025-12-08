// AI integration routes
// This endpoint handles AI requests with text, image, or audio inputs

const express = require('express')
const router = express.Router()

// POST /api/ai
// Accepts: { type: "text"|"image"|"audio", text?: string, url?: string }
// Calls AI provider API and returns: { reply: "..." }
router.post('/ai', async (req, res) => {
  try {
    const { type, text, url } = req.body

    // Validate request
    if (!type || !['text', 'image', 'audio'].includes(type)) {
      return res.status(400).json({
        message: 'Invalid type. Must be "text", "image", or "audio"',
      })
    }

    // Check if we have either text or url
    if (!text && !url) {
      return res.status(400).json({
        message: 'Either "text" or "url" must be provided',
      })
    }

    // Get API key from environment
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      console.error('OPENAI_API_KEY is not set in environment variables')
      return res.status(500).json({
        message: 'AI service is not configured. Please set OPENAI_API_KEY in your .env file.',
      })
    }

    // Build the prompt based on type and content
    let prompt = ''
    if (type === 'text' && text) {
      prompt = text
    } else if (type === 'image' && url) {
      prompt = `Please analyze this image: ${url}${text ? `\n\nAdditional context: ${text}` : ''}`
    } else if (type === 'audio' && url) {
      prompt = `Please transcribe and analyze this audio: ${url}${text ? `\n\nAdditional context: ${text}` : ''}`
    }

    // Replace MODEL_NAME with your actual model name (e.g., "gpt-4", "gpt-3.5-turbo")
    // For OpenAI, the model should be something like "gpt-4" or "gpt-3.5-turbo"
    const MODEL_NAME = process.env.OPENAI_MODEL_NAME || 'gpt-3.5-turbo'

    // For OpenAI API, the endpoint is: https://api.openai.com/v1/chat/completions
    // For other providers, you may need to adjust the URL
    const apiUrl = 'https://api.openai.com/v1/chat/completions'

    // Prepare the request body for OpenAI API
    // OpenAI uses a messages array format
    const requestBody = {
      model: MODEL_NAME,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 500, // Limit response length
    }

    // If type is image and we have a URL, we could use vision API format
    // For simplicity, we'll include the URL in the text prompt
    // For production, you might want to use OpenAI's vision API format:
    // content: [
    //   { type: "text", text: text || "What's in this image?" },
    //   { type: "image_url", image_url: { url: url } }
    // ]

    // Make the API request
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    })

    // Check if request was successful
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('AI API error:', response.status, errorData)
      return res.status(response.status).json({
        message: 'Failed to get AI response',
        detail: errorData.error?.message || 'Unknown error',
      })
    }

    // Parse the response
    const data = await response.json()

    // Extract the reply from OpenAI response format
    // OpenAI returns: { choices: [{ message: { content: "..." } }] }
    const reply = data.choices?.[0]?.message?.content || 'No response generated'

    // Return the reply
    return res.json({
      reply: reply,
    })
  } catch (error) {
    console.error('Error processing AI request:', error)
    return res.status(500).json({
      message: 'Internal server error',
      detail: error.message,
    })
  }
})

module.exports = router

