# NEXORA AI

AI-powered career platform for **students** and **professionals** — hackathons, internships, job matching, resume insights, and ATS gap analysis.

**Stack:** React (Vite) · Express · Groq · Gemini · JSearch

---

## Project structure

```
curjob/
├── client/          # Frontend (React + Vite + Tailwind)
│   └── src/
├── server/          # Backend API (Express)
│   └── index.js
├── .env.example     # Copy to .env and add your API keys
├── package.json     # Run both client + server together
└── README.md
```

---

## Requirements

- [Node.js](https://nodejs.org/) **18+** (20+ recommended)
- API keys (see below)

---

## Setup (first time)

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/curjob.git
cd curjob
```

### 2. Install dependencies

From the **project root** (`curjob`):

```bash
npm run install:all
```

This installs packages for the root, `server/`, and `client/`.

### 3. Environment variables

Copy the example file and fill in your keys:

```bash
copy .env.example .env
```

On macOS/Linux:

```bash
cp .env.example .env
```

Edit `.env` in the **root folder** (not inside `server/`):

| Variable | Used for |
|----------|----------|
| `GROQ_API_KEY` | Resume insights, student mentor |
| `GEMINI_API_KEY` | Resume gap detector |
| `JSEARCH_API_KEY` | Hackathons, internships, jobs search |

> **Never commit `.env`** — it is listed in `.gitignore`.

---

## Run locally

From the project root:

```bash
npm run dev
```

| Service | URL |
|---------|-----|
| **Website** | http://localhost:5173/ |
| **API** | http://localhost:5174/ |
| **Health check** | http://localhost:5174/api/health |

Keep the terminal open while using the app. After restarting your PC, run `npm run dev` again.

### Run client or server only

```bash
npm run dev:client   # Frontend only (port 5173)
npm run dev:server   # API only (port 5174)
```

---

## Production build

```bash
npm run build
```

Builds the client to `client/dist/`. Serve the API with:

```bash
npm start
```

For production, host the `client/dist` static files behind a reverse proxy and point `/api` to the Express server (see `client/vite.config.js` proxy for local dev).

---

## Features

| Mode | Feature | API |
|------|---------|-----|
| Student | Hackathons | JSearch |
| Student | Internships | PDF → Groq → JSearch |
| Student | Student Clone (mentor) | Groq |
| Job | Job Match | PDF → Groq → JSearch |
| Job | Resume Gap Detector | Gemini |

Search results open on dedicated results pages (orange & white theme).

---

## Publish to GitHub

1. Create a new repository on GitHub (empty, no README).
2. From this folder:

```bash
git init
git add .
git commit -m "Initial commit: NEXORA AI career platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/curjob.git
git push -u origin main
```

Replace `YOUR_USERNAME` and repo name with yours.

---

## License

MIT — use and modify freely; add your own license file if needed.
