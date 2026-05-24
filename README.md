# Lex Semantica — Legal Case Semantic Search

Semantic search over legal case law using sentence embeddings and vector similarity.
React (Vite) frontend · FastAPI proxy backend · Claude API for embeddings + summarisation.

## Repo structure

```
sematic-search-legal-cases/
├── frontend/        # Vite + React app
│   ├── src/
│   │   ├── App.jsx  # Full application
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── backend/         # FastAPI proxy (keeps API key server-side)
    ├── main.py
    ├── requirements.txt
    └── .env.example
```

## Quick start (local)

**1. Backend**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # then add your ANTHROPIC_API_KEY
uvicorn main:app --reload --port 8000
```

**2. Frontend**
```bash
cd frontend
npm install
npm run dev                   # → http://localhost:5173
```

## Deploy

- **Backend** → [Render](https://render.com) (free tier). Set `ANTHROPIC_API_KEY` + `FRONTEND_ORIGIN` as env vars.
- **Frontend** → GitHub Pages:
  1. Create `frontend/.env.production` with `VITE_API_URL=https://your-render-app.onrender.com`
  2. Run `npm run deploy` from `frontend/`
  3. Live at: `https://zack4909.github.io/sematic-search-legal-cases/`

## How it works

```
Browser → POST /api/messages (FastAPI) → Anthropic API
                                              ↓
                              64-dim embedding vector
                                              ↓
              Cosine similarity in JS against indexed corpus
                                              ↓
                              Ranked results + AI summaries
```
