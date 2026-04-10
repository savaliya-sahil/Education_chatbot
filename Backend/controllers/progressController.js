const { getOrCreateUser, saveNote: storeNote } = require("../models/userModel");
const { getOrCreateProgress } = require("../models/progressModel");

async function getProgress(req, res) {
  try {
    const userId = req.query.userId || "guest";
    const user = getOrCreateUser(userId);
    const progress = getOrCreateProgress(userId);

    return res.json({
      userId,
      topicsLearned: user.topicsLearned,
      points: user.points,
      badges: user.badges,
      notes: user.notes,
      weakAreas: progress.weakAreas,
      quizHistory: progress.quizHistory,
      planner: progress.planner,
      flashcards: progress.flashcards
    });
  } catch (error) {
    console.error("Progress error:", error.message);
    return res.status(500).json({ error: "Failed to fetch progress" });
  }
}

async function saveNote(req, res) {
  try {
    const { userId = "guest", note = "" } = req.body;
    if (!note) return res.status(400).json({ error: "note is required" });

    const notes = storeNote(userId, note);
    return res.json({ message: "Note saved", notes });
  } catch (error) {
    console.error("Save note error:", error.message);
    return res.status(500).json({ error: "Failed to save note" });
  }
}

module.exports = {
  getProgress,
  saveNote
};
