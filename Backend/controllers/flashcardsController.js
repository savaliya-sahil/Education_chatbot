const { askGroq } = require("../utils/groq");
const { setFlashcards } = require("../models/progressModel");
const { safeParseJson } = require("../utils/json");

async function generateFlashcards(req, res) {
  try {
    const { userId = "guest", topic = "" } = req.body;
    if (!topic) return res.status(400).json({ error: "topic is required" });

    const prompt = `Create 8 flashcards for ${topic}. Return JSON array with front and back keys.`;
    const generated = await askGroq(prompt);
    const cards = safeParseJson(generated, []);

    setFlashcards(userId, cards);

    return res.json({
      flashcards: cards,
      raw: generated
    });
  } catch (error) {
    console.error("Flashcards error:", error.message);
    return res.status(500).json({ error: "Failed to generate flashcards" });
  }
}

module.exports = { generateFlashcards };
