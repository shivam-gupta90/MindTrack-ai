# MindTrack AI — Frontend only

Two versions of the same frontend. Pick one.

Your FastAPI backend must be running at http://127.0.0.1:8000 with POST /predict and CORS enabled.

## Plain HTML / CSS / JS  (html-version/)
- Files: index.html, styles.css, app.js, config.js
- Run: `cd html-version && python -m http.server 8080`, open http://127.0.0.1:8080
- Change API URL in config.js (API_URL)

## React + TypeScript + Tailwind  (react-app/)
- `cd react-app && npm install && npm run dev`  -> http://localhost:5173
- Change API URL in .env (VITE_API_URL)

CORS in FastAPI (if not already set):
    from fastapi.middleware.cors import CORSMiddleware
    app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

## Deploying on Render (Static Site)

- **Option 1 — React app (`frontend-only/react-app`)**
  - Root Directory: `frontend-only/react-app`
  - Build Command: `npm install && npm run build`
  - Publish Directory: `dist`
  - Environment Variable: `VITE_API_URL=https://mindcare-ai-gnt0.onrender.com`

- **Option 2 — Plain HTML/JS (`frontend-only/html-version`, zero build step)**
  - Root Directory: `frontend-only/html-version`
  - Build Command: *(leave blank)*
  - Publish Directory: `.`

Score gauge assumes 0-100, higher = better. Adjust SCORE_MAX in config.js / VITE_SCORE_MAX in .env if your model differs.
