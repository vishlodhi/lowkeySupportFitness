# LowKey Support Fitness

Full-stack gym website, REST API backend, and admin control dashboard for **LowKey Support Fitness**.

## Structure

- `frontend/` — Public gym website (Vite + React, port `5173`)
- `admin/` — Admin Operations Dashboard (Vite + React, port `5174`)
- `backend/` — Node.js ESM REST API + JSON persistence (`backend/data/db.json`, port `5000`)

## Quick Start (All 3 Together)

Run from `frontend/`:

```bash
npm run dev
```

This uses `concurrently` to start:
- **Backend API:** http://localhost:5000
- **Website (Frontend):** http://localhost:5173
- **Admin Dashboard:** http://localhost:5174

To run only the frontend without backend/admin:

```bash
npm run dev:frontend
```

## Admin Login

Sign in at the Admin Portal (`http://localhost:5174` locally or your Vercel Admin URL) using your configured founder credentials.
