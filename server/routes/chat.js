const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { protect } = require("../middleware/authMiddleware");
const Conversation = require("../models/Conversation");

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
console.log("Gemini API Key:", !!process.env.GEMINI_API_KEY);
router.post("/", protect, async (req, res) => {
  try {
    const { message, conversationId, messages: history = [] } = req.body;

    if (!message?.trim()) {
      return res.status(400).json({ error: "Message is required" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const chatHistory = history.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({
      history: chatHistory,
    });

    const result = await model.generateContent(message);
    const assistantMessage = result.response.text();

    const newUserMsg = { role: "user", content: message };
    const newAssistantMsg = {
      role: "assistant",
      content: assistantMessage,
    };

    let conversation;

    if (conversationId) {
      conversation = await Conversation.findOneAndUpdate(
        { _id: conversationId, userId: req.user._id },
        {
          $push: {
            messages: {
              $each: [newUserMsg, newAssistantMsg],
            },
          },
        },
        { new: true },
      );
    }

    if (!conversation) {
      conversation = await Conversation.create({
        userId: req.user._id,
        messages: [...history, newUserMsg, newAssistantMsg],
      });
    }

    res.json({
      reply: assistantMessage,
      conversationId: conversation._id,
      conversation,
    });
  } catch (error) {
    console.error("Gemini Error:", error);

    if (error.status === 503) {
      return res.status(503).json({
        error: "Gemini is busy right now. Please try again in a few seconds.",
      });
    }

    if (error.status === 429) {
      return res.status(429).json({
        error: "Gemini quota exceeded. Try again later.",
      });
    }

    res.status(500).json({
      error: error.message || "Failed to get AI response",
    });
  }
});

module.exports = router;
