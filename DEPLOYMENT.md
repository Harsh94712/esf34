# MindBridge AI — Deployment Guide

> Stack: React + Vite (Vercel) · Express + Firebase Admin (Render) · Firebase Auth + Firestore + Storage

---

## Prerequisites

- Node.js 20+
- Firebase project set up (Authentication, Firestore, Storage enabled)
- GitHub account (Vercel and Render both deploy from GitHub)

---

## 1 — Firebase Console setup (do this first)

### 1a. Enable Authentication providers
Firebase Console → Authentication → Sign-in method → Enable:
- Email/Password
- Google
- Phone

### 1b. Add your Vercel domain to Authorized Domains
Firebase Console → Authentication → Settings → Authorized domains → **Add domain**
- Add `your-app.vercel.app` (update after Vercel deploy)
- `localhost` is already there for local dev

### 1c. Deploy Storage Security Rules
```bash
# From the project root (where firebase.json lives)
npm install -g firebase-tools
firebase login
firebase deploy --only storage
```
This deploys `storage.rules` which restricts avatar writes to the file owner only.

---

## 2 — Backend → Render

### 2a. Push to GitHub
```bash
# !! IMPORTANT: verify .env files are NOT tracked before committing !!
git init
git status              # confirm no .env files appear in the list
git add .
git commit -m "initial: MindBridge AI"
git remote add origin https://github.com/your-username/mindbridge-ai.git
git push -u origin main
```

### 2b. Create a Web Service on Render
1. Go to [render.com](https://render.com) → New → Web Service → connect your GitHub repo
2. Configure:

| Setting | Value |
|---|---|
| **Root Directory** | `backend` |
| **Runtime** | Node |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |
| **Instance Type** | Free (or Starter for always-on) |

### 2c. Add Environment Variables in Render Dashboard
Environment → Add Environment Variable:

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | `10000` (Render assigns the port — use `process.env.PORT`) |
| `FRONTEND_URL` | `http://localhost:5173,https://your-app.vercel.app` |
| `FIREBASE_PROJECT_ID` | `mind-bridge-ai-43535` |
| `FIREBASE_CLIENT_EMAIL` | `firebase-adminsdk-fbsvc@mind-bridge-ai-43535.iam.gserviceaccount.com` |
| `FIREBASE_PRIVATE_KEY` | Paste the full key — Render handles multi-line values correctly |
| `GEMINI_API_KEY` | *(add when Phase 5 is ready)* |

> **FRONTEND_URL** accepts a comma-separated list. This allows both localhost and
> your Vercel URL in a single env var — no need to change it per environment.

> **FIREBASE_PRIVATE_KEY**: Copy the exact value from `backend/.env` (including
> the `-----BEGIN/END PRIVATE KEY-----` lines). In Render's UI, paste it as-is —
> Render preserves newlines. Do NOT add extra quotes.

### 2d. Note your Render URL
After deploy, Render gives you a URL like `https://mindbridge-api.onrender.com`.
Copy it — you need it for the frontend step.

---

## 3 — Frontend → Vercel

### 3a. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) → New Project → Import your GitHub repo
2. Configure:

| Setting | Value |
|---|---|
| **Framework Preset** | Vite |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |

### 3b. Add Environment Variables in Vercel Dashboard
Project → Settings → Environment Variables:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://mindbridge-api.onrender.com/api/v1` |
| `VITE_FIREBASE_API_KEY` | `AIzaSyAiJouwDvxwf0I5_TmK9iCyKGJ-xqNrD6w` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `mind-bridge-ai-43535.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | `mind-bridge-ai-43535` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `mind-bridge-ai-43535.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `609954375812` |
| `VITE_FIREBASE_APP_ID` | `1:609954375812:web:b081641385f8981494bad1` |
| `VITE_FIREBASE_MEASUREMENT_ID` | `G-QW1LQVVS50` |

> Firebase client keys are **public by design** — they identify your project,
> not grant admin access. Your data is protected by Firebase Security Rules.

### 3c. Add Vercel domain to Firebase (after deploy)
Copy your `*.vercel.app` URL from Vercel → add it to Firebase Console →
Authentication → Settings → Authorized domains.

### 3d. Update FRONTEND_URL on Render
Go back to your Render service → Environment → update `FRONTEND_URL` to include
your real Vercel URL:
```
http://localhost:5173,https://your-app.vercel.app
```
Then trigger a manual redeploy on Render.

---

## 4 — Verify deployment

```bash
# 1. Health check (replace with your Render URL)
curl https://mindbridge-api.onrender.com/health

# Expected:
# {"success":true,"data":{"status":"ok","environment":"production",...}}

# 2. Open your Vercel URL in a browser
# — Landing page loads
# — Register / Login works
# — Dashboard loads after login
# — Profile picture upload works
# — Dark mode toggle persists
```

---

## 5 — Local Development

```bash
# Terminal 1 — Backend (http://localhost:3001)
cd backend
npm install
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Both `backend/.env` and `frontend/.env` are gitignored.
Copy values from `backend/.env` (already configured) for local dev.
For the frontend, `frontend/.env` already points to `http://localhost:3001/api/v1`.

---

## 6 — Environment variable reference

### Backend (`backend/.env`)
| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | Yes | `development` / `production` |
| `PORT` | Yes | Server port (Render sets this automatically) |
| `FRONTEND_URL` | Yes | Comma-separated allowed CORS origins |
| `FIREBASE_PROJECT_ID` | Yes | Firebase project ID |
| `FIREBASE_CLIENT_EMAIL` | Yes | Service account email |
| `FIREBASE_PRIVATE_KEY` | Yes | Service account private key |
| `GEMINI_API_KEY` | Phase 5 | Gemini API key for AI chat |

### Frontend (Vercel env vars)
| Variable | Description |
|---|---|
| `VITE_API_URL` | Full URL to backend API including `/api/v1` |
| `VITE_FIREBASE_*` | Firebase client SDK config (public) |
