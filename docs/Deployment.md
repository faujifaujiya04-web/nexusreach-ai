# Production Deployment Guide

This document describes how to deploy NexusReach AI to production platforms.

---

## 🚀 Backend Deployment (Uvicorn / FastAPI)

You can host the FastAPI server on platforms like **Render**, **Railway**, **Heroku**, or a custom **AWS/GCP VPS**.

### 1. Requirements
- Ensure `DATABASE_URL` points to a hosted PostgreSQL instance instead of SQLite (change config inside `backend/database/connection.py` if custom DB is desired).
- Set `JWT_SECRET_KEY` to a cryptographically secure random key.

### 2. Procfile / Command
Set the build and run commands:
- **Build command**: `pip install -r requirements.txt`
- **Start command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`

---

## 💻 Frontend Deployment (Vite SPA)

You can deploy the built SPA folder (`frontend/dist`) to **Vercel**, **Netlify**, or **GitHub Pages**.

### 1. SPA Rewrites
Because React Router uses HTML5 history API, refreshes on sub-routes (like `/dashboard` or `/pricing`) will throw 404s unless the host is configured to fall back to `index.html`. We have pre-configured fallback configurations:
- **Vercel**: Handled automatically by `frontend/vercel.json` (rewrites paths to `/index.html`).
- **Netlify/Render**: Handled automatically by `frontend/public/_redirects` (`/* /index.html 200`).

### 2. Vite Build Parameters
- **Build command**: `npm run build`
- **Output directory**: `dist`
- **API URL mapping**: Configure `axios` base URLs inside `frontend/src/services/api.js` to target your deployed backend server URL.

---

## 🔒 CORS Headers Configuration
Inside `backend/main.py`, update the `allow_origins` array inside the CORS middleware to list only your absolute frontend production domain name, preventing unauthorized scripting requests.
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-production-app.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```
