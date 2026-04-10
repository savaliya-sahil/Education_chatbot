const progress = new Map();

function getOrCreateProgress(userId = "guest") {
  if (!progress.has(userId)) {
    progress.set(userId, {
      userId,
      quizHistory: [],
      weakAreas: [],
      streak: 1,
      planner: [],
      flashcards: []
    });
  }
  return progress.get(userId);
}

function addQuizResult(userId, topic, score, total) {
  const p = getOrCreateProgress(userId);
  p.quizHistory.push({ at: new Date().toISOString(), topic, score, total });

  if (score / total < 0.5 && topic && !p.weakAreas.includes(topic)) {
    p.weakAreas.push(topic);
  }
}

function setStudyPlan(userId, plan) {
  const p = getOrCreateProgress(userId);
  p.planner = plan;
}

function setFlashcards(userId, cards) {
  const p = getOrCreateProgress(userId);
  p.flashcards = cards;
}

module.exports = {
  getOrCreateProgress,
  addQuizResult,
  setStudyPlan,
  setFlashcards
};
