# FinTrack Systems

> **Enterprise Fleet Management, Live Tracking, Task Recovery & Field Operations Platform**

A full-stack monorepo containing three separate projects:

---

## Projects

| Project | Tech Stack | Description |
|---|---|---|
| [`fintrack-frontend/`](./fintrack-frontend/) | React 19 + Vite + TypeScript + Tailwind | Web admin portal — fleet overview, live tracking, task & user management |
| [`fintrack-backend/`](./fintrack-backend/) | FastAPI + SQLAlchemy + PostgreSQL | REST API — auth, GPS logs, attendance, tasks, photo uploads |
| [`fintrack-android/`](./fintrack-android/) | Kotlin + Jetpack Compose + Hilt | Native Android app for field agents |

---

## Quick Start

### Backend
```bash
cd fintrack-backend
pip install -r requirements.txt
uvicorn app.main:app --reload
# Docs → http://localhost:8000/docs
```

### Frontend (Web)
```bash
cd fintrack-frontend
npm install
npm run dev
# App → http://localhost:3000
```

### Android
Open `fintrack-android/` in **Android Studio** and sync Gradle.
Set `BASE_URL` in `app/build.gradle.kts` to match your backend address.

---

## Architecture Overview

```
fintrack-systems/
├── fintrack-frontend/   # React/Vite web admin portal
├── fintrack-backend/    # FastAPI REST backend (Python)
├── fintrack-android/    # Kotlin/Compose field agent app
├── README.md            # ← You are here
└── .gitignore
```

### Data Flow
```
Android App ──────┐
                  ├──► FastAPI Backend ◄──── Web Frontend
                  │         │
              GPS/Tasks   PostgreSQL/SQLite
```
