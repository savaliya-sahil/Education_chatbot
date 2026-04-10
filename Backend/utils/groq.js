const axios = require("axios");

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
const GROQ_FALLBACK_MODEL = process.env.GROQ_FALLBACK_MODEL || "llama-3.1-8b-instant";

function buildTutorPrompt(inputText, options = {}) {
  const historyBlock = options.historyText
    ? `\n\nConversation memory:\n${options.historyText}`
    : "";

  const continuityBlock = options.responseContext
    ? `\n\nImportant context:\n${options.responseContext}`
    : "";

  const languageBlock = options.language === "english" ? "Answer in clear English." : "Answer in simple Hinglish.";

  return `You are a friendly AI tutor.\n\nUse the conversation memory and previous context to answer follow-up questions consistently. If the user asks a follow-up, answer based on prior chat and the latest topic.\n\nExplain the following in a simple, step-by-step format.\nInclude:\n* Explanation\n* Example\n* Summary\n\n${languageBlock}\nStart response with:\n'Ji khoooseee ji 😄✨'${continuityBlock}${historyBlock}\n\nContent:\n${inputText}`;
}

async function askGroq(inputText, options = {}) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GROQ_API_KEY in environment variables.");
  }

  const content = buildTutorPrompt(inputText, options);

  async function requestModel(modelName) {
    return axios.post(
      GROQ_API_URL,
      {
        model: modelName,
        messages: [{ role: "user", content }],
        temperature: 0.5,
        max_tokens: 1024
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        timeout: 30000
      }
    );
  }

  let response;
  try {
    response = await requestModel(GROQ_MODEL);
  } catch (error) {
    const status = error?.response?.status;
    if (status === 429 && GROQ_FALLBACK_MODEL && GROQ_FALLBACK_MODEL !== GROQ_MODEL) {
      response = await requestModel(GROQ_FALLBACK_MODEL);
    } else {
      throw error;
    }
  }

  const text = response.data?.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("Empty response from Groq.");
  }

  return text;
}

module.exports = {
  askGroq,
  buildTutorPrompt
};
