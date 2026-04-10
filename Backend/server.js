const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

const chatRoutes = require("./routes/chat");
const imageRoutes = require("./routes/image");
const pdfRoutes = require("./routes/pdf");
const revisionRoutes = require("./routes/revision");
const quizRoutes = require("./routes/quiz");
const progressRoutes = require("./routes/progress");
const flashcardsRoutes = require("./routes/flashcards");
const plannerRoutes = require("./routes/planner");

// Load .env from Backend folder regardless of where node is started from.
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "PenguDrive AI API" });
});

app.use("/api/chat", chatRoutes);
app.use("/api/upload-image", imageRoutes);
app.use("/api", pdfRoutes);
app.use("/api/revision-chit", revisionRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/save-note", progressRoutes);
app.use("/api/flashcards", flashcardsRoutes);
app.use("/api/study-plan", plannerRoutes);

app.use((error, _req, res, next) => {
  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Ji khoooseee ji 😄✨ request format sahi JSON me bhejo."
    });
  }

  if (error?.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      error: "Ji khoooseee ji 😄✨ file size 5MB se kam rakho."
    });
  }

  if (error?.message === "ONLY_IMAGE_ALLOWED") {
    return res.status(400).json({
      error: "Ji khoooseee ji 😄✨ sirf jpg ya png image upload karo."
    });
  }

  if (error?.message === "ONLY_PDF_ALLOWED") {
    return res.status(400).json({
      error: "Ji khoooseee ji 😄✨ sirf PDF file upload karo."
    });
  }

  return next(error);
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: "Ji khoooseee ji 😄✨ backend me temporary issue hai, please retry karo."
  });
});

app.listen(PORT, () => {
  console.log(`PenguDrive backend running on http://localhost:${PORT}`);
});
