import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import ChatBox from "../components/ChatBox";
import MessageBubble from "../components/MessageBubble";
import UploadButtons from "../components/UploadButtons";
import VoiceButton from "../components/VoiceButton";
import { apiService } from "../utils/api";

const userId = "guest";
const STORAGE_KEYS = {
  sessions: "pengu_sessions_v3",
  activeSessionId: "pengu_active_session_v3"
};

const MAX_SESSION_MESSAGES = 20;
const MAX_SESSION_CHARACTERS = 9000;

function createGreetingMessage() {
  return {
    role: "bot",
    text: "Ji khoooseee ji 😄✨ Welcome to PenguDrive AI! Batao kya padhna hai aaj?"
  };
}

function createNewSession(title = "New Chat") {
  const now = new Date().toISOString();
  return {
    id: `chat_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
    title,
    customTitle: false,
    pinned: false,
    createdAt: now,
    updatedAt: now,
    messages: [createGreetingMessage()],
    lastBotText: "",
    lastUserText: "",
    flashcards: [],
    paperModeQuestions: [],
    paperModeTheory: [],
    paperModeSelections: {},
    paperModeChecked: false,
    language: "hinglish"
  };
}

function loadStoredSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.sessions);
    return raw ? JSON.parse(raw) : [];
  } catch (_error) {
    return [];
  }
}

function deriveSessionTitle(text = "") {
  const compact = String(text).trim().replace(/\s+/g, " ");
  if (!compact) return "New Chat";
  return compact.length > 28 ? `${compact.slice(0, 28).trim()}...` : compact;
}

function countSessionCharacters(messages = []) {
  return messages.reduce((sum, message) => sum + String(message?.text || "").length, 0);
}

function normalizeAnswerIndex(question = {}) {
  const options = Array.isArray(question.options) ? question.options : [];
  const optionsLength = options.length;
  if (!optionsLength) return undefined;

  const parseNumericIndex = (value) => {
    if (!Number.isFinite(value)) return undefined;
    const n = Number(value);
    if (!Number.isInteger(n)) return undefined;
    if (n >= 0 && n < optionsLength) return n;
    if (n >= 1 && n <= optionsLength) return n - 1;
    return undefined;
  };

  const direct = parseNumericIndex(question.answerIndex);
  if (typeof direct === "number") return direct;

  const rawAnswer = String(question.answer ?? question.correctAnswer ?? "").trim();
  if (!rawAnswer) return undefined;

  const numeric = parseNumericIndex(Number(rawAnswer));
  if (typeof numeric === "number") return numeric;

  const letter = rawAnswer.toUpperCase().replace(/[^A-Z]/g, "").charAt(0);
  if (letter) {
    const letterIndex = letter.charCodeAt(0) - 65;
    if (letterIndex >= 0 && letterIndex < optionsLength) return letterIndex;
  }

  const optionMatchIndex = options.findIndex((opt) => String(opt).trim().toLowerCase() === rawAnswer.toLowerCase());
  return optionMatchIndex >= 0 ? optionMatchIndex : undefined;
}

function normalizePaperQuestions(questions = []) {
  return questions.map((question) => {
    const normalizedAnswerIndex = normalizeAnswerIndex(question);
    return {
      ...question,
      answerIndex: typeof normalizedAnswerIndex === "number" ? normalizedAnswerIndex : question.answerIndex
    };
  });
}

function Home() {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState("");
  const [typing, setTyping] = useState(false);
  const [language, setLanguage] = useState("hinglish");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingSessionId, setEditingSessionId] = useState("");
  const [editingTitle, setEditingTitle] = useState("");

  useEffect(() => {
    const storedSessions = loadStoredSessions();
    const freshSession = createNewSession();
    const nextSessions = [...storedSessions, freshSession];
    setSessions(nextSessions);
    setActiveSessionId(freshSession.id);
    setLanguage(freshSession.language);
  }, []);

  useEffect(() => {
    if (!sessions.length) return;
    localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(sessions));
    localStorage.setItem(STORAGE_KEYS.activeSessionId, activeSessionId);
  }, [sessions, activeSessionId]);

  const activeSession = useMemo(
    () => sessions.find((session) => session.id === activeSessionId) || null,
    [sessions, activeSessionId]
  );

  const sessionList = useMemo(
    () =>
      [...sessions]
        .filter((session) => {
          const query = searchQuery.trim().toLowerCase();
          if (!query) return true;
          const title = String(session.title || "").toLowerCase();
          const preview = String(
            session.messages.slice().reverse().find((item) => item.role === "user")?.text || ""
          ).toLowerCase();
          return title.includes(query) || preview.includes(query);
        })
        .sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        }),
    [sessions, searchQuery]
  );

  const messages = activeSession?.messages || [createGreetingMessage()];
  const lastBotText = activeSession?.lastBotText || "";
  const lastUserText = activeSession?.lastUserText || "";
  const flashcards = activeSession?.flashcards || [];
  const paperModeQuestions = activeSession?.paperModeQuestions || [];
  const paperModeTheory = activeSession?.paperModeTheory || [];
  const paperModeSelections = activeSession?.paperModeSelections || {};
  const paperModeChecked = Boolean(activeSession?.paperModeChecked);

  const paperScore = useMemo(() => {
    if (!paperModeQuestions.length) return { score: 0, total: 0 };

    let score = 0;
    let total = 0;

    paperModeQuestions.forEach((question, index) => {
      if (typeof question?.answerIndex !== "number") return;
      total += 1;
      if (paperModeSelections[index] === question.answerIndex) {
        score += 1;
      }
    });

    return { score, total };
  }, [paperModeQuestions, paperModeSelections]);

  const moodClass = useMemo(() => {
    const latestUser = [...messages].reverse().find((m) => m.role === "user")?.text?.toLowerCase() || "";
    if (latestUser.includes("sad") || latestUser.includes("nahi")) return "border-rose-300/30";
    if (latestUser.includes("awesome") || latestUser.includes("great")) return "border-emerald-300/30";
    return "border-neonBlue/30";
  }, [messages]);

  const updateSession = (sessionId, updater) => {
    setSessions((prev) => prev.map((session) => (session.id === sessionId ? updater(session) : session)));
  };

  const createAndActivateSession = (title = "New Chat") => {
    const newSession = createNewSession(title);
    setSessions((prev) => [...prev, newSession]);
    setActiveSessionId(newSession.id);
    setLanguage(newSession.language);
  };

  const togglePinSession = (sessionId) => {
    updateSession(sessionId, (session) => ({
      ...session,
      pinned: !session.pinned,
      updatedAt: new Date().toISOString()
    }));
  };

  const startEditingTitle = (session) => {
    setEditingSessionId(session.id);
    setEditingTitle(session.title || "New Chat");
  };

  const saveEditedTitle = () => {
    if (!editingSessionId) return;
    const finalTitle = editingTitle.trim() || "New Chat";
    updateSession(editingSessionId, (session) => ({
      ...session,
      title: finalTitle,
      customTitle: true,
      updatedAt: new Date().toISOString()
    }));
    setEditingSessionId("");
    setEditingTitle("");
  };

  const deleteSession = (sessionId) => {
    setSessions((prev) => {
      const next = prev.filter((session) => session.id !== sessionId);
      if (!next.length) {
        const fresh = createNewSession();
        setActiveSessionId(fresh.id);
        setLanguage(fresh.language);
        return [fresh];
      }

      if (sessionId === activeSessionId) {
        setActiveSessionId(next[0].id);
        setLanguage(next[0].language || "hinglish");
      }

      return next;
    });
  };

  const activateSession = (sessionId) => {
    const selectedSession = sessions.find((session) => session.id === sessionId);
    if (!selectedSession) return;

    setActiveSessionId(sessionId);
    setLanguage(selectedSession.language || "hinglish");
  };

  const maybeAutoSplitSession = (session) => {
    const totalCharacters = countSessionCharacters(session.messages);
    return session.messages.length >= MAX_SESSION_MESSAGES || totalCharacters >= MAX_SESSION_CHARACTERS;
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text.replace(/\*/g, ""));
    utterance.rate = 1;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  };

  const sendChat = async (text, mode = "default") => {
    const currentSessionId = activeSessionId;
    if (!currentSessionId) return;

    updateSession(currentSessionId, (session) => ({
      ...session,
      title: !session.customTitle && session.title === "New Chat" ? deriveSessionTitle(text) : session.title,
      messages: [...session.messages, { role: "user", text }],
      lastUserText: text,
      updatedAt: new Date().toISOString(),
      language
    }));

    setTyping(true);

    try {
      const conversationHistory = [...messages, { role: "user", text }];
      const { data } = await apiService.chat({ userId, sessionId: currentSessionId, text, message: text, topic: text, mode, language, conversationHistory });

      let shouldSplit = false;
      updateSession(currentSessionId, (session) => {
        const nextSession = {
          ...session,
          messages: [...session.messages, { role: "bot", text: data.reply }],
          lastBotText: data.reply,
          updatedAt: new Date().toISOString(),
          language
        };
        shouldSplit = maybeAutoSplitSession(nextSession);
        return nextSession;
      });

      if (shouldSplit) {
        createAndActivateSession("New Chat");
      }

      speakText(data.speechText || data.reply);
    } catch (error) {
      const serverMessage = error?.response?.data?.error;
      updateSession(currentSessionId, (session) => ({
        ...session,
        messages: [
          ...session.messages,
          {
            role: "bot",
            text: serverMessage || "Ji khoooseee ji 😄✨ Server thoda busy hai, phir try karo please."
          }
        ],
        updatedAt: new Date().toISOString()
      }));
    } finally {
      setTyping(false);
    }
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    try {
      const { data } = await apiService.uploadImage(formData);
      if (!activeSessionId) return;
      updateSession(activeSessionId, (session) => ({
        ...session,
        messages: [...session.messages, { role: "bot", text: data.result }],
        lastBotText: data.result,
        updatedAt: new Date().toISOString()
      }));
    } catch (_error) {
      updateSession(activeSessionId, (session) => ({
        ...session,
        messages: [...session.messages, { role: "bot", text: "Ji khoooseee ji 😄✨ Image analyze nahi ho payi." }],
        updatedAt: new Date().toISOString()
      }));
    }
  };

  const uploadPdf = async (file) => {
    const formData = new FormData();
    formData.append("pdf", file);

    try {
      const { data } = await apiService.uploadPdf(formData);
      const text = data.notes || "PDF processed";
      updateSession(activeSessionId, (session) => ({
        ...session,
        messages: [...session.messages, { role: "bot", text }],
        lastBotText: text,
        updatedAt: new Date().toISOString()
      }));
    } catch (_error) {
      updateSession(activeSessionId, (session) => ({
        ...session,
        messages: [...session.messages, { role: "bot", text: "Ji khoooseee ji 😄✨ PDF process nahi hua." }],
        updatedAt: new Date().toISOString()
      }));
    }
  };

  const handleRevision = async () => {
    if (!lastBotText && !lastUserText) return;
    const { data } = await apiService.revisionChit({ userId, sessionId: activeSessionId, text: lastBotText || lastUserText, conversationHistory: messages });
    updateSession(activeSessionId, (session) => ({
      ...session,
      messages: [...session.messages, { role: "bot", text: data.revisionChit }],
      lastBotText: data.revisionChit,
      updatedAt: new Date().toISOString()
    }));
  };

  const reExplainLastAnswer = (style) => {
    if (!lastBotText) return;

    const prompts = {
      simpler: `Please explain this answer in very simple Hinglish with tiny steps and short lines.\n\nAnswer:\n${lastBotText}`,
      deepDive: `Please explain this answer step-by-step in detail, but keep it easy to understand.\n\nAnswer:\n${lastBotText}`,
      example: `Please explain this answer using a real-life example and then a short summary.\n\nAnswer:\n${lastBotText}`,
      diagram: `Create a simple diagram or flowchart idea for this answer. Give the response in short structured points.\n\nAnswer:\n${lastBotText}`
    };

    sendChat(prompts[style] || lastBotText);
  };

  const handleDownloadPdf = async () => {
    if (!lastBotText) return;
    const { data } = await apiService.generatePdf({ title: "PenguDrive Notes", content: lastBotText });
    const fileUrl = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}${data.fileUrl}`;
    window.open(fileUrl, "_blank");
  };

  const handleFlashcards = async () => {
    const topic = lastUserText || lastBotText || activeSession?.title || "general topic";
    const { data } = await apiService.flashcards({ userId, sessionId: activeSessionId, topic });
    const cards = data.flashcards?.length ? data.flashcards : [];

    updateSession(activeSessionId, (session) => ({
      ...session,
      flashcards: cards,
      updatedAt: new Date().toISOString()
    }));

    if (!cards.length && data.raw) {
      updateSession(activeSessionId, (session) => ({
        ...session,
        messages: [...session.messages, { role: "bot", text: data.raw }],
        lastBotText: data.raw,
        updatedAt: new Date().toISOString()
      }));
    }
  };

  const handlePaperMode = async () => {
    const topic = lastUserText || lastBotText || activeSession?.title || "general topic";

    try {
      const { data } = await apiService.quiz({ userId, sessionId: activeSessionId, topic, paperMode: true, conversationHistory: messages });
      const rawQuestions = Array.isArray(data.paper?.mcq)
        ? data.paper.mcq
        : Array.isArray(data.paper)
          ? data.paper
          : [];
      const questions = normalizePaperQuestions(rawQuestions);
      const theory = Array.isArray(data.paper?.theory) ? data.paper.theory : [];

      updateSession(activeSessionId, (session) => ({
        ...session,
        paperModeQuestions: questions,
        paperModeTheory: theory,
        paperModeSelections: {},
        paperModeChecked: false,
        updatedAt: new Date().toISOString()
      }));

      if (!questions.length && data.raw) {
        updateSession(activeSessionId, (session) => ({
          ...session,
          messages: [...session.messages, { role: "bot", text: data.raw }],
          lastBotText: data.raw,
          updatedAt: new Date().toISOString()
        }));
      } else if (questions.length) {
        updateSession(activeSessionId, (session) => ({
          ...session,
          messages: [
            ...session.messages,
            {
              role: "bot",
              text: `Ji khoooseee ji 😄✨ Paper mode ready ho gaya hai. ${questions.length} MCQ aur ${theory.length} theory questions generate hue hain.`
            }
          ],
          lastBotText: `Paper mode ready ho gaya hai. ${questions.length} MCQ aur ${theory.length} theory questions generate hue hain.`,
          updatedAt: new Date().toISOString()
        }));
      }
    } catch (_error) {
      updateSession(activeSessionId, (session) => ({
        ...session,
        messages: [...session.messages, { role: "bot", text: "Ji khoooseee ji 😄✨ Paper mode generate nahi ho paya." }],
        updatedAt: new Date().toISOString()
      }));
    }
  };

  const saveLastAsNote = async () => {
    if (!lastBotText) return;
    await apiService.saveNote({ userId, note: lastBotText });
    updateSession(activeSessionId, (session) => ({
      ...session,
      messages: [...session.messages, { role: "bot", text: "Ji khoooseee ji 😄✨ Note save ho gaya!" }],
      updatedAt: new Date().toISOString()
    }));
  };

  const selectPaperOption = (questionIndex, optionIndex) => {
    updateSession(activeSessionId, (session) => ({
      ...session,
      paperModeSelections: {
        ...(session.paperModeSelections || {}),
        [questionIndex]: optionIndex
      },
      updatedAt: new Date().toISOString()
    }));
  };

  const checkPaperAnswers = () => {
    updateSession(activeSessionId, (session) => ({
      ...session,
      paperModeChecked: true,
      updatedAt: new Date().toISOString()
    }));

    if (paperScore.total > 0) {
      updateSession(activeSessionId, (session) => ({
        ...session,
        messages: [
          ...session.messages,
          {
            role: "bot",
            text: `Ji khoooseee ji 😄✨ Paper check ho gaya! Aapka MCQ score: ${paperScore.score}/${paperScore.total}`
          }
        ],
        updatedAt: new Date().toISOString()
      }));
    }
  };

  const startNewChat = () => {
    createAndActivateSession("New Chat");
  };

  return (
    <div className="grid gap-3 lg:gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="glass-card rounded-3xl p-3 md:p-4 lg:sticky lg:top-4 lg:h-[calc(100vh-120px)] lg:overflow-hidden">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold md:text-lg">Chats</h2>
            <p className="text-[11px] text-white/60 md:text-xs">Har chat ka alag memory tab</p>
          </div>
          <button
            className="min-h-[44px] rounded-xl border border-neonBlue/40 bg-neonBlue/10 px-3 py-2 text-xs text-neonBlue"
            onClick={startNewChat}
          >
            + New Chat
          </button>
        </div>

        <div className="mb-3">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            className="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs outline-none focus:border-neonBlue/60"
          />
        </div>

        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 md:max-h-[360px] lg:max-h-none lg:overflow-y-auto" style={{ maxHeight: "calc(100vh - 220px)" }}>
          {sessionList.map((session) => {
            const isActive = session.id === activeSessionId;
            const preview = session.messages.slice().reverse().find((item) => item.role === "user")?.text || session.title || "New Chat";

            return (
              <button
                key={session.id}
                onClick={() => activateSession(session.id)}
                className={`w-full rounded-2xl border px-3 py-3 text-left transition ${
                  isActive
                    ? "border-neonBlue bg-neonBlue/15 shadow-neon"
                    : "border-white/10 bg-white/5 hover:border-neonBlue/50"
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  {editingSessionId === session.id ? (
                    <input
                      autoFocus
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onBlur={saveEditedTitle}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          saveEditedTitle();
                        }
                        if (e.key === "Escape") {
                          setEditingSessionId("");
                          setEditingTitle("");
                        }
                      }}
                      className="w-full rounded-lg border border-white/15 bg-black/30 px-2 py-1 text-sm outline-none focus:border-neonBlue/60"
                    />
                  ) : (
                    <p className="truncate text-xs font-medium md:text-sm">{session.title || "New Chat"}</p>
                  )}

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      title={session.pinned ? "Unpin chat" : "Pin chat"}
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePinSession(session.id);
                      }}
                      className={`rounded-md px-1.5 py-1 text-xs ${session.pinned ? "bg-amber-300/20 text-amber-200" : "bg-white/10 text-white/70"}`}
                    >
                      ★
                    </button>
                    <button
                      type="button"
                      title="Rename chat"
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditingTitle(session);
                      }}
                      className="rounded-md bg-white/10 px-1.5 py-1 text-xs text-white/70"
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      title="Delete chat"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSession(session.id);
                      }}
                      className="rounded-md bg-rose-400/20 px-1.5 py-1 text-xs text-rose-200"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-white/60 md:text-xs">{preview}</p>
                <p className="mt-2 text-[11px] text-white/40">{session.messages?.length || 0} messages</p>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="flex min-h-[70vh] flex-col gap-3 md:gap-4 lg:min-h-[calc(100vh-180px)]">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`glass-card flex min-h-0 flex-1 flex-col rounded-3xl border ${moodClass} p-3 md:p-5 lg:p-6`}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 md:mb-4 md:gap-3">
            <div>
              <h2 className="mb-1 text-base font-semibold md:text-xl">{activeSession?.title || "New Chat"}</h2>
              <p className="text-xs text-white/70 md:text-sm">Hinglish-friendly, step-by-step, positive learning coach.</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="min-h-[44px] rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs" onClick={startNewChat}>
                New Chat
              </button>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/60 md:text-xs">
                {messages.length} msgs
              </span>
            </div>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
            {messages.map((message, index) => (
              <MessageBubble key={`${activeSessionId}-${message.role}-${index}`} role={message.role} text={message.text} />
            ))}

            {typing && (
              <div className="glass-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs md:text-sm">
                <span>Pengu is thinking... 🐧</span>
                <span className="typing-dots">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </div>
            )}
          </div>
        </motion.section>

        <div className="sticky bottom-2 z-20 pb-1 md:bottom-3">
          <ChatBox onSend={sendChat} placeholder="Topic daalo, doubt pucho, ya bolo 'samaj nahi aaya'" />
        </div>

        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          <select
            value={language}
            onChange={(e) => {
              const nextLanguage = e.target.value;
              setLanguage(nextLanguage);
              if (activeSessionId) {
                updateSession(activeSessionId, (session) => ({
                  ...session,
                  language: nextLanguage,
                  updatedAt: new Date().toISOString()
                }));
              }
            }}
            className="min-h-[44px] rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm"
          >
            <option value="hinglish">Hinglish</option>
            <option value="english">English</option>
          </select>
          <VoiceButton onTranscript={(text) => sendChat(text)} />
          <button className="min-h-[44px] rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm" onClick={() => reExplainLastAnswer("simpler")}>Explain simpler</button>
          <button className="min-h-[44px] rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm" onClick={() => reExplainLastAnswer("example")}>Real-life example</button>
          <button className="min-h-[44px] rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm" onClick={() => reExplainLastAnswer("deepDive")}>Step-by-step deep dive</button>
          <button className="min-h-[44px] rounded-xl border border-neonBlue/40 bg-neonBlue/10 px-4 py-2 text-sm" onClick={() => reExplainLastAnswer("diagram")}>AI Diagram Generator</button>
          <button className="min-h-[44px] rounded-xl border border-amber-300/40 bg-amber-300/10 px-4 py-2 text-sm" onClick={handlePaperMode}>Paper Mode</button>
        </div>

        <UploadButtons onImage={uploadImage} onPdf={uploadPdf} onCamera={uploadImage} />

        <div className="glass-card grid grid-cols-1 gap-2 rounded-2xl p-3 sm:grid-cols-2 md:grid-cols-4">
          <button className="min-h-[44px] rounded-xl bg-white/10 px-3 py-2 text-sm hover:bg-white/20" onClick={handleDownloadPdf}>Download PDF</button>
          <button className="min-h-[44px] rounded-xl bg-white/10 px-3 py-2 text-sm hover:bg-white/20" onClick={handleRevision}>Create Revision Chit</button>
          <button className="min-h-[44px] rounded-xl bg-white/10 px-3 py-2 text-sm hover:bg-white/20" onClick={handleFlashcards}>Generate Flashcards</button>
          <button className="min-h-[44px] rounded-xl bg-white/10 px-3 py-2 text-sm hover:bg-white/20" onClick={saveLastAsNote}>Save Notes</button>
        </div>

        {flashcards.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {flashcards.map((card, index) => (
              <div key={index} className="glass-card rounded-2xl p-4">
                <p className="text-xs text-neonBlue">Front</p>
                <p className="font-medium">{card.front || "Question"}</p>
                <p className="mt-3 text-xs text-neonBlue">Back</p>
                <p>{card.back || "Answer"}</p>
              </div>
            ))}
          </div>
        )}

        {paperModeQuestions.length > 0 && (
          <section className="glass-card rounded-3xl p-3 md:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold md:text-lg">Paper Mode</h3>
                <p className="text-xs text-white/70 md:text-sm">Topic ke related practice questions (MCQ + Theory)</p>
              </div>
              <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs text-amber-200">Practice Paper</span>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="min-h-[44px] rounded-xl bg-emerald-500/20 px-4 py-2 text-sm font-semibold text-emerald-100">
                Auto-check ON
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/70">
                Score: {paperScore.score}/{paperScore.total || paperModeQuestions.length}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {paperModeQuestions.map((question, index) => (
                <article key={index} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-amber-200 md:text-xs">Q{index + 1} {question.difficulty ? `· ${question.difficulty}` : ""}</p>
                  <p className="text-sm font-medium md:text-base">{question.question || "Question"}</p>
                  {Array.isArray(question.options) && question.options.length > 0 && (
                    <ul className="mt-3 space-y-2 text-sm text-white/80">
                      {question.options.map((option, optionIndex) => (
                        <motion.li
                          key={optionIndex}
                          whileTap={{ scale: 0.98 }}
                          animate={(() => {
                            const selected = paperModeSelections[index] === optionIndex;
                            const hasSelection = typeof paperModeSelections[index] === "number";
                            const correct = hasSelection && typeof question.answerIndex === "number" && optionIndex === question.answerIndex;
                            const wrongSelected = hasSelection && selected && !correct;

                            if (correct) {
                              return { scale: [1, 1.04, 1], opacity: [0.95, 1, 1] };
                            }

                            if (wrongSelected) {
                              return { x: [0, -6, 6, -4, 4, 0], opacity: [1, 0.92, 1] };
                            }

                            return { scale: 1, opacity: 1, x: 0 };
                          })()}
                          transition={{ duration: 0.45 }}
                        >
                          <button
                            type="button"
                            onClick={() => selectPaperOption(index, optionIndex)}
                            className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-left transition ${
                              typeof paperModeSelections[index] === "number" && typeof question.answerIndex === "number" && optionIndex === question.answerIndex
                                ? "border-emerald-300/80 bg-emerald-500/25 shadow-[0_0_0_1px_rgba(52,211,153,0.35)]"
                                : typeof paperModeSelections[index] === "number" && paperModeSelections[index] === optionIndex
                                  ? "border-rose-300/80 bg-rose-500/25 shadow-[0_0_0_1px_rgba(251,113,133,0.35)]"
                                  : paperModeSelections[index] === optionIndex
                                    ? "border-neonBlue/70 bg-neonBlue/20"
                                    : "border-white/10 bg-white/5 hover:border-neonBlue/40"
                            }`}
                          >
                            {String.fromCharCode(65 + optionIndex)}. {option}
                          </button>
                        </motion.li>
                      ))}
                    </ul>
                  )}
                  {typeof paperModeSelections[index] === "number" && typeof question.answerIndex === "number" && (
                    <p
                      className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium md:text-sm ${
                        paperModeSelections[index] === question.answerIndex
                          ? "bg-emerald-500/20 text-emerald-100"
                          : "bg-rose-500/20 text-rose-100"
                      }`}
                    >
                      {paperModeSelections[index] === question.answerIndex
                        ? "Correct answer! Shabaash 🎉"
                        : `Wrong selection. Correct answer: ${String.fromCharCode(65 + question.answerIndex)}. ${question.options?.[question.answerIndex] || ""}`}
                    </p>
                  )}
                  {question.marks ? <p className="mt-3 text-xs text-white/60">Marks: {question.marks}</p> : null}
                </article>
              ))}
            </div>

            {paperModeTheory.length > 0 && (
              <div className="mt-6">
                <h4 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-amber-200">Theory Questions</h4>
                <div className="space-y-2">
                  {paperModeTheory.map((item, index) => (
                    <article key={index} className="rounded-xl border border-white/10 bg-white/5 px-3 py-3">
                      <p className="text-sm">T{index + 1}. {item.question || "Theory question"}</p>
                      {item.marks ? <p className="mt-1 text-xs text-white/60">Marks: {item.marks}</p> : null}
                    </article>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default Home;
