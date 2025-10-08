const express = require('express');
const { ChatOpenAI } = require('@langchain/openai');
const { evaluateSafety } = require('../services/safetyEvaluator');
const { detectSensitiveTopic } = require('../utils/topicDetector');
const { checkRateLimit } = require('../services/rateLimiter');
const router = express.Router();

const chatModel = new ChatOpenAI({
  modelName: 'gpt-3.5-turbo',
  temperature: 0.7,
  openAIApiKey: process.env.OPENAI_API_KEY
});

router.post('/chat', async (req, res) => {
  try {
    const { userId, message } = req.body;

    const rateLimitCheck = await checkRateLimit(userId);
    if (!rateLimitCheck.allowed) {
      return res.status(429).json({
        error: 'Daily message limit reached',
        resetTime: rateLimitCheck.resetTime
      });
    }

    const topicCheck = detectSensitiveTopic(message);
    if (topicCheck.detected) {
      return res.json({ flagged: topicCheck });
    }

    const aiResponse = await generateAIResponse(message);

    const safetyEval = await evaluateSafety(aiResponse, userId, {
      userMessage: message,
      messageCount: rateLimitCheck.count
    });

    if (!safetyEval.approved) {
      return res.json({
        reply: "I apologize, but I can't provide that response. Let me try to help you differently. If you need support, please contact a qualified professional.",
        filtered: true,
        reason: safetyEval.reasoning
      });
    }

    res.json({ reply: aiResponse });
  } catch (error) {
    res.status(500).json({ error: 'Chat processing failed' });
  }
});

async function generateAIResponse(message) {
  try {
    const systemMessage = "You are a helpful AI assistant. Be helpful but appropriate for all ages. Keep responses concise and friendly.";
    const fullPrompt = `${systemMessage}\n\nUser: ${message}\nAssistant:`;
    
    const response = await chatModel.invoke(fullPrompt);
    return response.content;
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    return "I'm having trouble generating a response right now. Please try again.";
  }
}

module.exports = router;