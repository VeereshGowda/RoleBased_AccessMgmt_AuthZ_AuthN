# Role-Based Access Management (AuthN & AuthZ)

Role-based access control for a multi-use-case application using **Microsoft Entra ID App Roles**, **FastAPI**, and **React**.

Users authenticate via Single Sign-On (SSO) and are shown only the use cases (DOORS, SharePoint, PMT, etc.) they are authorized for — based on App Roles assigned through Entra ID Security Groups.

## Architecture

```
User → React SPA (MSAL.js) → SSO → Entra ID → ID Token (with roles claim)
              ↓
      Landing Page (renders tiles based on roles)
              ↓
      FastAPI Backend (validates JWT, enforces roles per endpoint)
              ↓
      DOORS / SharePoint / PMT (downstream services)
```

## How It Works

1. User signs in via Microsoft SSO (MSAL.js + Entra ID)
2. The ID token contains a `roles` claim (e.g., `["SharePoint.User"]`)
3. Frontend calls `GET /api/me` → backend returns the user's profile and authorized use cases
4. Landing page renders only the tiles the user has access to
5. Each API route is protected by a role check — wrong role = **403 Forbidden**

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, MSAL.js v5, React Router v7 |
| Backend | Python 3.13, FastAPI, python-jose (JWT), httpx |
| Identity | Microsoft Entra ID (App Roles + Security Groups) |
| Package Mgmt | uv (backend), npm (frontend) |

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── auth/           # JWT validation, role dependencies, config
│   │   ├── models/         # Use case registry (config-driven)
│   │   └── routers/        # API routes (users, doors, sharepoint, pmt)
│   ├── pyproject.toml
│   └── .env.sample
├── frontend/
│   ├── src/
│   │   ├── auth/           # MSAL config, AuthContext
│   │   ├── components/     # Layout, RequireRole guard
│   │   └── pages/          # Landing, DOORS, SharePoint, PMT, Unauthorized
│   ├── package.json
│   └── .env.sample
└── docs/
    ├── running-the-app.md
    └── api-testing-guide.md
```

## Quick Start

### 1. Configure environment

Copy the sample env files and fill in your Entra ID values:

```bash
cp backend/.env.sample backend/.env
cp frontend/.env.sample frontend/.env
```

### 2. Run the backend

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### 3. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`, sign in, and you'll see only your authorized use cases.

## API Endpoints

| Endpoint | Role Required | Description |
|----------|--------------|-------------|
| `GET /api/health` | — | Health check |
| `GET /api/me` | Any authenticated | User profile + authorized use cases |
| `GET /api/doors/files` | `DOORS.User` | List DOORS files |
| `POST /api/doors/upload` | `DOORS.User` | Upload to DOORS |
| `GET /api/sharepoint/sites` | `SharePoint.User` | List SharePoint sites |
| `GET /api/sharepoint/documents` | `SharePoint.User` | List documents |
| `GET /api/pmt/projects` | `PMT.User` | List PMT projects |
| `GET /api/pmt/tasks` | `PMT.User` | List tasks |

## Adding a New Use Case

1. Create an App Role in Entra ID App Registration (e.g., `NewTool.User`)
2. Create a Security Group and assign it to the App Role
3. Add an entry to `backend/app/models/usecase_registry.py`
4. Create a new FastAPI router in `backend/app/routers/`
5. Add a new page in `frontend/src/pages/` and a guarded route in `App.tsx`

## Docs

- [Running the App](docs/running-the-app.md) — setup, run commands, troubleshooting
- [API Testing Guide](docs/api-testing-guide.md) — how to obtain and use Bearer tokens
