# Backend — AuthN-AuthZ

Role-based access management API built with **FastAPI** and **Microsoft Entra ID App Roles**.

## Setup

```bash
cd backend
uv sync
```

## Configuration

Set the following environment variables:

| Variable           | Description                              |
|--------------------|------------------------------------------|
| `AZURE_TENANT_ID`  | Microsoft Entra ID tenant ID             |
| `AZURE_CLIENT_ID`  | App Registration client ID               |

## Run

```bash
uv run uvicorn app.main:app --reload --port 8000
```

## API Endpoints

| Endpoint                | Role Required      | Description                        |
|-------------------------|--------------------|------------------------------------|
| `GET /api/health`       | —                  | Health check (unauthenticated)     |
| `GET /api/me`           | Any authenticated  | User profile + authorized usecases |
| `GET /api/doors/files`  | `DOORS.User`       | List DOORS files                   |
| `POST /api/doors/upload`| `DOORS.User`       | Upload file to DOORS               |
| `GET /api/sharepoint/sites`     | `SharePoint.User` | List SharePoint sites     |
| `GET /api/sharepoint/documents` | `SharePoint.User` | List recent documents     |
| `GET /api/pmt/projects` | `PMT.User`         | List PMT projects                  |
| `GET /api/pmt/tasks`    | `PMT.User`         | List assigned tasks                |
