const { askGroq } = require("../utils/groq");
const { getOrCreateUser, saveChat, getRecentSessionHistory, addTopic } = require("../models/userModel");

function buildMemoryBlock(userId, sessionId, conversationHistory = []) {
  const user = getOrCreateUser(userId);
  const recentHistory = Array.isArray(conversationHistory) && conversationHistory.length
    ? conversationHistory.slice(-6)
    : getRecentSessionHistory(userId, sessionId, 6);

  const historyText = recentHistory.length
    ? recentHistory
        .map((entry, index) => {
          const role = entry?.role === "bot" ? "Assistant" : "User";
          const text = String(entry?.text || entry?.message || entry?.response || "").trim();
          return `Turn ${index + 1} ${role}: ${text}`;
        })
        .join("\n\n")
    : "No previous chat history.";

  return {
    historyText,
    lastTopic: user.lastTopic || ""
  };
}

async function handleChat(req, res) {
  try {
    const { userId = "guest", sessionId = "default", text = "", message = "", topic = "", language = "hinglish", conversationHistory = [] } = req.body;
    const inputText = String(text || message || topic || "").trim();

    if (!inputText) {
      return res.status(400).json({
        error: "Ji khoooseee ji 😄✨ text bhejo taaki main help kar sakun."
      });
    }

    const { historyText, lastTopic } = buildMemoryBlock(userId, sessionId, conversationHistory);
    const responseContext = lastTopic ? `Last learned topic: ${lastTopic}` : "";
    const reply = await askGroq(inputText, {
      language,
      historyText,
      responseContext
    });

    saveChat(userId, inputText, reply, sessionId, inputText);
    addTopic(userId, inputText);

    return res.json({
      reply,
      speechText: reply
    });
  } catch (error) {
    const status = error?.response?.status;
    const isTimeout = error?.code === "ECONNABORTED";
    console.error("Chat error:", error.message);

    if (status === 429) {
      return res.status(429).json({
        error: "Ji khoooseee ji 😄✨ abhi AI requests zyada aa rahi hain (rate limit). 30-60 sec baad dobara try karo."
      });
    }

    if (status === 401 || status === 403) {
      return res.status(503).json({
        error: "Ji khoooseee ji 😄✨ AI key/config issue aa raha hai. Backend restart karke phir try karo."
      });
    }

    if (isTimeout) {
      return res.status(504).json({
        error: "Ji khoooseee ji 😄✨ AI response slow hai, please thodi der baad retry karo."
      });
    }

    return res.status(500).json({
      error: "Ji khoooseee ji 😄✨ abhi AI service issue aa raha hai, thodi der baad try karo."
    });
  }
}

module.exports = { handleChat };
