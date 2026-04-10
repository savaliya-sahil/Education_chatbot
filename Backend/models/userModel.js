const users = new Map();

function getOrCreateUser(userId = "guest") {
  if (!users.has(userId)) {
    users.set(userId, {
      userId,
      level: "beginner",
      language: "hinglish",
      topicsLearned: [],
      chatHistory: [],
      chatSessions: {},
      notes: [],
      points: 0,
      badges: [],
      reminderEnabled: true,
      lastTopic: ""
    });
  }

  return users.get(userId);
}

function buildSessionTitle(message = "") {
  const compact = String(message).trim().replace(/\s+/g, " ");
  if (!compact) return "New Chat";
  return compact.length > 28 ? `${compact.slice(0, 28).trim()}...` : compact;
}

function getOrCreateChatSession(userId = "guest", sessionId = "default", titleHint = "") {
  const user = getOrCreateUser(userId);

  if (!user.chatSessions[sessionId]) {
    user.chatSessions[sessionId] = {
      sessionId,
      title: titleHint || "New Chat",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: []
    };
  }

  return user.chatSessions[sessionId];
}

function saveChat(userId, message, response, sessionId = "default", titleHint = "") {
  const user = getOrCreateUser(userId);
  user.chatHistory.push({
    at: new Date().toISOString(),
    message,
    response
  });
  user.points += 2;

  const session = getOrCreateChatSession(userId, sessionId, titleHint || buildSessionTitle(message));
  session.messages.push({
    at: new Date().toISOString(),
    message,
    response
  });
  session.updatedAt = new Date().toISOString();

  if (session.messages.length === 1 && (!session.title || session.title === "New Chat")) {
    session.title = buildSessionTitle(message);
  }
}

function getRecentChatHistory(userId, limit = 6) {
  const user = getOrCreateUser(userId);
  return user.chatHistory.slice(-limit);
}

function getRecentSessionHistory(userId, sessionId = "default", limit = 6) {
  const session = getOrCreateChatSession(userId, sessionId);
  return session.messages.slice(-limit);
}

function getChatSessions(userId) {
  const user = getOrCreateUser(userId);
  return Object.values(user.chatSessions || {}).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

function saveNote(userId, note) {
  const user = getOrCreateUser(userId);
  user.notes.push({ id: Date.now().toString(), note, at: new Date().toISOString() });
  user.points += 5;

  if (user.notes.length >= 5 && !user.badges.includes("Smart Learner")) {
    user.badges.push("Smart Learner");
  }

  return user.notes;
}

function addTopic(userId, topic) {
  const user = getOrCreateUser(userId);
  if (topic && !user.topicsLearned.includes(topic)) user.topicsLearned.push(topic);
  if (topic) user.lastTopic = topic;
}

module.exports = {
  getOrCreateUser,
  saveChat,
  getRecentChatHistory,
  getRecentSessionHistory,
  getChatSessions,
  saveNote,
  addTopic
};
