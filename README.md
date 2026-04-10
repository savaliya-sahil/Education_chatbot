# PenguDrive AI 🐧🚘

AI-powered education web app with premium BMW + Penguin inspired UI, gamified study tools, and modular backend APIs.

## Stack

- Frontend: React (Vite), Tailwind CSS, Framer Motion, Chart.js
- Backend: Node.js, Express, Gemini API, Multer, PDFKit

## Project Structure

- `Frontend/` UI app
- `Backend/` API server

## Setup

### 1) Backend

```bash
cd Backend
npm install
npm run dev
```

Set environment variables in `Backend/.env`:

```env
GEMINI_API_KEY=your_key
PORT=5000
```

### 2) Frontend

```bash
cd Frontend
npm install
npm run dev
```

Optional frontend env (`Frontend/.env`):

```env
VITE_API_BASE_URL=http://localhost:5000
```

## Available APIs

- `POST /api/chat`
- `POST /api/upload-image`
- `POST /api/upload-pdf`
- `POST /api/generate-pdf`
- `POST /api/revision-chit`
- `POST /api/quiz`
- `GET /api/progress`
- `POST /api/save-note`
- `POST /api/flashcards`
- `POST /api/study-plan`

## Feature Highlights

- Friendly Hinglish chatbot with auto simplification on confusion
- Topic explain + examples + summary
- Image homework solving + camera capture support
- PDF upload notes generation + downloadable PDF responses
- Flashcards, revision chit, notes history
- Planner generation with motivational nudges
- Progress dashboard with points, badges, weak-area detection
- Game mode for quiz-style study sessions
- Voice input (speech-to-text) + voice response playback (text-to-speech)
- Diagram generation mode via Gemini

## Production Notes

- Do not commit real API keys
- Move in-memory model storage to DB (Mongo/Postgres/Redis) for production scale
- Add auth/JWT and user accounts before public deployment
- Add rate limiting and request validation middleware for security
