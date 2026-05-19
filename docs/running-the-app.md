# Running the Application — Backend & Frontend

## Prerequisites

| Tool | Purpose | Install |
|------|---------|---------|
| **Python 3.13+** | Backend runtime | [python.org](https://www.python.org/downloads/) |
| **uv** | Python package manager | `pip install uv` or [docs.astral.sh/uv](https://docs.astral.sh/uv/) |
| **Node.js 18+** | Frontend runtime | [nodejs.org](https://nodejs.org/) |
| **npm** | Frontend package manager | Included with Node.js |

## Environment Setup

### 1. Create backend `.env` file

Create `backend/.env` with your Entra ID configuration:

```env
AZURE_TENANT_ID=your-tenant-id-here
AZURE_CLIENT_ID=your-client-id-here
```

### 2. Create frontend `.env` file

Create `frontend/.env` with:

```env
VITE_AZURE_TENANT_ID=your-tenant-id-here
```

> **Note:** Never commit `.env` files to source control. They are already in `.gitignore`.

---

## Backend (FastAPI)

### Install dependencies

```bash
cd backend
uv sync
```

### Run the server

```bash
uv run uvicorn app.main:app --reload --port 8000
```

### Verify it's running

Open `http://localhost:8000/api/health` in your browser. You should see:

```json
{"status": "healthy"}
```

The Swagger UI is available at `http://localhost:8000/docs`.

---

## Frontend (React)

### Install dependencies

```bash
cd frontend
npm install
```

### Run the dev server

```bash
npm run dev
```

### Open the app

Navigate to `http://localhost:3000` in your browser.

---

## End-to-End Flow

1. Start the **backend** first (port 8000)
2. Start the **frontend** second (port 3000)
3. Open `http://localhost:3000` in your browser
4. Click **"Sign in with Microsoft"**
5. Authenticate with your organization account
6. The **Landing Page** displays use case tiles based on your assigned App Roles
7. Click a tile to access that use case — the frontend calls the backend with a Bearer token automatically

---

## Troubleshooting

### "AZURE_TENANT_ID environment variable is required"
- Ensure `backend/.env` exists and contains `AZURE_TENANT_ID`
- Restart the backend server after creating the `.env` file

### Frontend shows blank page after sign-in
- Open DevTools (F12) → Console tab → check for errors
- Verify `frontend/.env` has the correct `VITE_AZURE_TENANT_ID`
- Restart the frontend dev server after creating/editing `.env`

### "Approval required" during sign-in
- Go to Azure Portal → App Registration → API permissions
- Ensure only `openid` and `profile` are listed as delegated permissions
- Click **"Grant admin consent"** if any permissions are pending
- Clear browser session storage and retry

### CORS errors in browser console
- Ensure the backend is running on port 8000
- The backend already allows `http://localhost:3000` and `http://localhost:5173` as CORS origins
- If using a different port, update `allow_origins` in `backend/app/main.py`

### 401 Unauthorized on API calls
- Token may have expired (tokens last 60–90 minutes)
- Sign out and sign back in to get a fresh token
- Verify the `AZURE_CLIENT_ID` matches between backend and frontend configs

### 403 Forbidden on a specific use case API
- This means RBAC is working correctly — you don't have the required App Role
- Verify your user is in the correct Security Group assigned to the App Role in Enterprise Application → Users and groups

### Redirect URI mismatch error during sign-in
- Go to Azure Portal → App Registration → Authentication
- Ensure `http://localhost:3000` is added as a **SPA** redirect URI (not Web)
- Also enable **ID tokens** and **Access tokens** checkboxes
