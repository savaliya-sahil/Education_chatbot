function extractJsonPayload(text = "") {
  const cleaned = String(text).replace(/```json|```/g, "").trim();
  const objectStart = cleaned.indexOf("{");
  const objectEnd = cleaned.lastIndexOf("}");
  if (objectStart !== -1 && objectEnd !== -1 && objectEnd > objectStart) {
    return cleaned.slice(objectStart, objectEnd + 1);
  }

  const arrayStart = cleaned.indexOf("[");
  const arrayEnd = cleaned.lastIndexOf("]");

  if (arrayStart !== -1 && arrayEnd !== -1 && arrayEnd > arrayStart) {
    return cleaned.slice(arrayStart, arrayEnd + 1);
  }

  return cleaned;
}

function safeParseJson(text = "", fallback = null) {
  try {
    return JSON.parse(extractJsonPayload(text));
  } catch (_error) {
    return fallback;
  }
}

module.exports = {
  extractJsonPayload,
  safeParseJson
};
