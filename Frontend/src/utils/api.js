import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const api = axios.create({
  baseURL,
  timeout: 30000
});

export const apiService = {
  chat: (payload) => api.post("/api/chat", payload),
  uploadImage: (formData) => api.post("/api/upload-image", formData),
  uploadPdf: (formData) => api.post("/api/upload-pdf", formData),
  generatePdf: (payload) => api.post("/api/generate-pdf", payload),
  revisionChit: (payload) => api.post("/api/revision-chit", payload),
  quiz: (payload) => api.post("/api/quiz", payload),
  progress: (userId = "guest") => api.get(`/api/progress?userId=${userId}`),
  saveNote: (payload) => api.post("/api/save-note", payload),
  flashcards: (payload) => api.post("/api/flashcards", payload),
  studyPlan: (payload) => api.post("/api/study-plan", payload)
};

export default api;
