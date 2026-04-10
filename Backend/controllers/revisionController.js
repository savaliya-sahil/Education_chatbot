const { askGroq } = require("../utils/groq");
const { getOrCreateUser, getRecentSessionHistory } = require("../models/userModel");

function formatTranscript(entries) {
  return entries
    .map((entry, index) => {
      const role = entry?.role === "bot" ? "Assistant" : "User";
      const text = String(entry?.text || entry?.message || entry?.response || "").trim();
      return `Turn ${index + 1} ${role}: ${text}`;
    })
    .join("\n\n");
}

async function generateRevisionChit(req, res) {
  try {
    const { userId = "guest", sessionId = "default", text = "", conversationHistory = [] } = req.body;
    const user = getOrCreateUser(userId);

    const sessionHistory = Array.isArray(conversationHistory) && conversationHistory.length
      ? conversationHistory
      : getRecentSessionHistory(userId, sessionId, 200);

    const historyText = sessionHistory.length ? formatTranscript(sessionHistory) : "No prior chat history available.";

    const combinedText = [
      `Current focus text:\n${text || ""}`,
      `Full previous chat history:\n${historyText}`
    ]
      .filter(Boolean)
      .join("\n\n");

    const prompt = `Create an ultra concise revision chit from the full conversation below.\nRules:\n- Maximum 10 bullet points\n- Include only key formulas, definitions, and high-value facts\n- Prefer exam-ready language\n- Combine the entire discussion, not just the latest message\n\nConversation:\n${combinedText}`;
    const revisionChit = await askGroq(prompt);

    return res.json({ revisionChit });
  } catch (error) {
    console.error("Revision error:", error.message);
    return res.status(500).json({ error: "Failed to generate revision chit" });
  }
}

module.exports = { generateRevisionChit };
