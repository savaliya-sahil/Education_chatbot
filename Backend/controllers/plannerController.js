const { askGroq } = require("../utils/groq");
const { setStudyPlan } = require("../models/progressModel");
const { safeParseJson } = require("../utils/json");

async function generateStudyPlan(req, res) {
  try {
    const { userId = "guest", goal = "", days = 7, level = "beginner" } = req.body;
    if (!goal) return res.status(400).json({ error: "goal is required" });

    const prompt = `Create a ${days}-day study plan for goal: ${goal}. Level: ${level}. Return JSON array where each item has day, focus, tasks, quiz.`;
    const generated = await askGroq(prompt);
    const plan = safeParseJson(generated, []);

    setStudyPlan(userId, plan);

    return res.json({
      message: "Plan created",
      plan,
      motivationalMessage: "Ji khoooseee ji 😄✨ Roz thoda padhoge toh goal pakka crack hoga!"
    });
  } catch (error) {
    console.error("Planner error:", error.message);
    return res.status(500).json({ error: "Failed to generate study plan" });
  }
}

module.exports = { generateStudyPlan };
