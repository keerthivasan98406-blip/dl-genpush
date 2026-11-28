# CodeBox – Online Multi-Language IDE

A lightweight web-based code editor and compiler, built with React + Vite (frontend) and Node.js + Express (backend), powered by the Judge0 API for real code execution.

---

## Features

- Monaco Editor with syntax highlighting for 12+ languages
- Real code execution via Judge0 (Python, Java, C, C++, JavaScript, TypeScript, Go, PHP, Ruby, C#, Kotlin, Rust)
- File management: New, Open, Save, Save As (File System Access API), Download
- Unsaved-changes indicator and before-unload warning
- Custom stdin input
- Execution output with stdout / stderr / compile errors / timing
- Settings panel: font size, word wrap, minimap
- Responsive: desktop, tablet, mobile

---

## Project Structure

```
CodeBox/
├── frontend/          React + Vite app
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       ├── utils/
│       └── styles/
└── backend/           Node.js + Express API
    └── src/
        ├── routes/
        ├── controllers/
        ├── services/
        └── middleware/
```

---

## Setup

### 1 – Get a Judge0 API key

Option A (RapidAPI – easiest):
1. Go to https://rapidapi.com/judge0-official/api/judge0-ce
2. Subscribe to the free plan
3. Copy your **X-RapidAPI-Key**

Option B (self-host):
- Deploy Judge0 CE yourself: https://github.com/judge0/judge0

---

### 2 – Configure the backend

Edit `backend/.env`:

```
PORT=5000
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your_rapidapi_key_here
JUDGE0_API_HOST=judge0-ce.p.rapidapi.com
FRONTEND_URL=http://localhost:5173
```

---

### 3 – Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### 4 – Run

Open **two terminals**:

**Terminal 1 – Backend:**
```bash
cd backend
npm run dev        # or: npm start
```
Backend runs at http://localhost:5000

**Terminal 2 – Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs at http://localhost:5173

Open http://localhost:5173 in your browser.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/health | Health check |
| GET | /api/languages | List supported languages |
| POST | /api/execute | Submit code, returns token |
| GET | /api/execute/:token | Poll result by token |

---

## Notes

- **Files are saved directly to your computer** via the File System Access API (Chrome/Edge) or downloaded as a Blob fallback.
- No database, no server-side file storage, no localStorage.
- API keys stay on the backend – never sent to the browser.
