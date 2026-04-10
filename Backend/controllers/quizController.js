const { askGroq } = require("../utils/groq");
const { addQuizResult } = require("../models/progressModel");
const { getOrCreateUser, getRecentSessionHistory } = require("../models/userModel");
const { safeParseJson } = require("../utils/json");

function formatTranscript(entries) {
  return entries
    .map((entry, index) => {
      const role = entry?.role === "bot" ? "Assistant" : "User";
      const text = String(entry?.text || entry?.message || entry?.response || "").trim();
      return `Turn ${index + 1} ${role}: ${text}`;
    })
    .join("\n\n");
}

function buildHistoryText(userId, sessionId) {
  const recentHistory = getRecentSessionHistory(userId, sessionId, 6);
  if (!recentHistory.length) return "No previous chat history available.";

  return formatTranscript(recentHistory);
}

async function generateOrEvaluateQuiz(req, res) {
  try {
    const { userId = "guest", sessionId = "default", topic = "", answers = null, questions = null, paperMode = false, conversationHistory = [] } = req.body;

    if (!topic && !questions) {
      return res.status(400).json({ error: "topic is required" });
    }

    if (paperMode) {
      const historyText = Array.isArray(conversationHistory) && conversationHistory.length
        ? formatTranscript(conversationHistory.slice(-6))
        : buildHistoryText(userId, sessionId);
      const prompt = `You are a strict but friendly teacher. Create a question paper based on the study topic and conversation history below.\n\nRules:\n- Return ONLY valid JSON object (no markdown, no explanation text)\n- JSON must have keys: mcq, theory\n- mcq must contain 8 questions\n- theory must contain 3 questions\n- Each mcq item must have: question, options (array of 4), answerIndex (0-3), difficulty, marks\n- Each theory item must have: question, marks\n- Mix easy, medium, and one challenge MCQ\n\nTopic: ${topic}\n\nConversation history:\n${historyText}`;

      const generated = await askGroq(prompt);
      const parsed = safeParseJson(generated, {});

      let paper;
      if (Array.isArray(parsed)) {
        paper = { mcq: parsed, theory: [] };
      } else {
        paper = {
          mcq: Array.isArray(parsed?.mcq) ? parsed.mcq : [],
          theory: Array.isArray(parsed?.theory) ? parsed.theory : []
        };
      }

      return res.json({
        paper,
        raw: generated
      });
    }

    if (!answers) {
      const prompt = `Generate 5 MCQs for topic: ${topic}. Return JSON array with fields: question, options (array of 4), answer, explanation.`;
      const generated = await askGroq(prompt);
      const quiz = safeParseJson(generated, []);

      return res.json({
        quiz,
        raw: generated
      });
    }

    const total = answers.length;
    const score = answers.filter((a) => a.isCorrect).length;
    addQuizResult(userId, topic, score, total);

    const user = getOrCreateUser(userId);
    user.points += score * 10;
    if (user.points >= 100 && !user.badges.includes("Consistent")) user.badges.push("Consistent");

    return res.json({
      score,
      total,
      percentage: Math.round((score / total) * 100),
      message: "Ji khoooseee ji 😄✨ Quiz done! Great progress!"
    });
  } catch (error) {
    console.error("Quiz error:", error.message);
    return res.status(500).json({ error: "Failed to process quiz" });
  }
}

module.exports = { generateOrEvaluateQuiz };
