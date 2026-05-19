# API Testing Guide — Obtaining and Using Bearer Tokens

This guide explains how to obtain a Bearer token for testing backend APIs directly (Swagger UI, Postman, curl) outside of the React frontend.

> **Note:** When using the React frontend, token acquisition is handled automatically by MSAL.js — no manual steps needed.

---

## Option 1: Grab Token from Browser DevTools (Quickest)

1. Open the frontend at `http://localhost:3000` and sign in
2. Open browser DevTools (`F12`)
3. Go to the **Network** tab
4. Look for the `me` request (call to `/api/me`)
5. Click the request → go to **Headers** tab
6. Copy the `Authorization` header value (it looks like `Bearer eyJ0eXAiOi...`)
7. The token after `Bearer ` is your access token

### Using the token in Swagger UI

1. Open `http://localhost:8000/docs` (FastAPI auto-generated Swagger UI)
2. Click the **Authorize** button (lock icon at the top right)
3. In the **Value** field, paste the token (without the `Bearer ` prefix — just the `eyJ0eXAi...` part)
4. Click **Authorize** → **Close**
5. All "Try it out" API calls will now include the token automatically
6. Test endpoints like `GET /api/me`, `GET /api/sharepoint/sites`, etc.

### Using the token in curl

```bash
curl -H "Authorization: Bearer eyJ0eXAiOi..." http://localhost:8000/api/me
```

---

## Option 2: Postman (OAuth 2.0 with PKCE)

1. Open Postman → create a new request
2. Go to the **Authorization** tab
3. Set **Type** to `OAuth 2.0`
4. Configure the following:

| Field              | Value                                                                                              |
|--------------------|----------------------------------------------------------------------------------------------------|
| Grant Type         | `Authorization Code (With PKCE)`                                                                   |
| Auth URL           | `https://login.microsoftonline.com/0ae51e19-07c8-4e4b-bb6d-648ee58410f4/oauth2/v2.0/authorize`     |
| Access Token URL   | `https://login.microsoftonline.com/0ae51e19-07c8-4e4b-bb6d-648ee58410f4/oauth2/v2.0/token`         |
| Client ID          | `172a5684-5c19-404f-a01a-a1d3bb538964`                                                             |
| Scope              | `openid profile`                                                                                   |
| Callback URL       | `http://localhost:3000`                                                                            |

5. Click **Get New Access Token**
6. Sign in with your Microsoft account in the browser popup
7. Postman will receive the token — click **Use Token**
8. Now send requests to `http://localhost:8000/api/me`, `http://localhost:8000/api/sharepoint/sites`, etc.

---

## Option 3: Decode and Inspect a Token

To verify the `roles` claim is present in your token:

1. Copy the access token (from DevTools or Postman)
2. Go to [https://jwt.ms](https://jwt.ms)
3. Paste the token
4. Check the decoded payload for the `roles` claim:
   ```json
   {
     "roles": ["SharePoint.User"],
     "name": "Your Name",
     "preferred_username": "your.email@company.com"
   }
   ```

---

## Expected API Behavior Based on Roles

| Your Role          | API Endpoint                    | Expected Result |
|--------------------|---------------------------------|-----------------|
| `SharePoint.User`  | `GET /api/me`                   | 200 — returns your profile + SharePoint use case |
| `SharePoint.User`  | `GET /api/sharepoint/sites`     | 200 — returns SharePoint sites |
| `SharePoint.User`  | `GET /api/sharepoint/documents` | 200 — returns documents |
| `SharePoint.User`  | `GET /api/doors/files`          | **403** — Access denied (no DOORS.User role) |
| `SharePoint.User`  | `GET /api/pmt/projects`         | **403** — Access denied (no PMT.User role) |
| No token           | `GET /api/me`                   | **401** — Unauthorized |
| No token           | `GET /api/health`               | 200 — health check (unauthenticated) |

---

## Token Lifetime

- Access tokens from Entra ID are valid for **60–90 minutes** by default
- If your token expires during testing, repeat the steps above to get a fresh one
- The React frontend handles token renewal automatically via MSAL's `acquireTokenSilent`
