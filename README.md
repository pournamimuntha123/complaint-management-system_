# Complaint Management System

A full-stack web app to submit, track, and manage complaints.  
**Frontend:** React + Vite → deployed on **Vercel**  
**Backend:** Node.js + Express + SQLite → deployed on **Render**

---

## Project Structure

```
complaint-management-system/
├── frontend/          ← React app (Vercel)
└── backend/           ← Express API (Render)
```

---

## Local Development

### 1. Backend

```bash
cd backend
cp .env.example .env        # copy env file
npm install
npm run dev                  # runs on http://localhost:5000
```

**Default admin account (auto-created):**
- Email: `admin@cms.com`
- Password: `admin123`

### 2. Frontend

```bash
cd frontend
cp .env.example .env         # copy env file
# .env already points to http://localhost:5000
npm install
npm run dev                  # runs on http://localhost:5173
```

Open http://localhost:5173 in your browser.

---

## Features

| Feature | User | Admin |
|---|---|---|
| Register / Login | ✅ | ✅ |
| Submit complaint | ✅ | — |
| View own complaints | ✅ | — |
| Filter by status | ✅ | ✅ |
| Dashboard with stats | ✅ | ✅ |
| View all complaints | — | ✅ |
| Update status & priority | — | ✅ |
| Add admin response note | — | ✅ |
| View all users | — | ✅ |

---

## Deploy to Production

### Step 1 — Deploy Backend to Render

1. Push the `backend/` folder to a GitHub repo (or the whole monorepo)
2. Go to https://render.com → **New Web Service**
3. Connect your GitHub repo
4. Set these settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add environment variables:
   - `JWT_SECRET` → any long random string (e.g. `openssl rand -hex 32`)
   - `FRONTEND_URL` → your Vercel URL (add after frontend deploy)
   - `DB_PATH` → `/opt/render/project/src/data/cms.db`
6. Click **Deploy** — note your backend URL e.g. `https://cms-backend.onrender.com`

> ⚠️ Render free tier spins down after inactivity. First request may be slow (cold start).

---

### Step 2 — Deploy Frontend to Vercel

1. Push the `frontend/` folder to GitHub
2. Go to https://vercel.com → **New Project**
3. Import your repo
4. Set **Root Directory** to `frontend`
5. Add environment variable:
   - `VITE_API_URL` → your Render backend URL (e.g. `https://cms-backend.onrender.com`)
6. Click **Deploy**

---

### Step 3 — Update CORS on Backend

Go back to Render → your service → Environment:
- Update `FRONTEND_URL` to your actual Vercel URL
- Render will auto-redeploy

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |

### Complaints (User)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/complaints` | Get my complaints |
| POST | `/api/complaints` | Submit complaint |
| GET | `/api/complaints/:id` | Get single complaint |

### Admin (requires admin role)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/complaints` | All complaints (filterable) |
| PATCH | `/api/admin/complaints/:id` | Update status/priority/note |
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/users` | All users |

---

## Tech Stack

- **Frontend:** React 18, React Router 6, Axios, Vite
- **Backend:** Node.js, Express, better-sqlite3, bcryptjs, jsonwebtoken
- **Database:** SQLite (file-based, zero config)
- **Auth:** JWT tokens stored in localStorage
