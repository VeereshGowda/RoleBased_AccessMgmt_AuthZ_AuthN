/**
 * App — Root component with routing configuration.
 *
 * Sets up:
 *  - MSAL Provider for SSO
 *  - AuthProvider for role-based context
 *  - React Router with RequireRole guards on each use case route
 */
import { BrowserRouter, Routes, Route } from "react-router-dom";
import {
  MsalProvider,
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
  useMsal,
} from "@azure/msal-react";
import type { IPublicClientApplication } from "@azure/msal-browser";
import { AuthProvider } from "./auth/AuthContext";
import { loginRequest } from "./auth/msalConfig";
import Layout from "./components/Layout";
import RequireRole from "./components/RequireRole";
import LandingPage from "./pages/LandingPage";
import DoorsPage from "./pages/DoorsPage";
import SharePointPage from "./pages/SharePointPage";
import PMTPage from "./pages/PMTPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";

function LoginButton() {
  const { instance } = useMsal();
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
      }}
    >
      <h1 style={{ marginBottom: "1rem" }}>AuthN-AuthZ App</h1>
      <p style={{ color: "#666", marginBottom: "2rem" }}>
        Sign in with your organization account to continue.
      </p>
      <button
        onClick={() => instance.loginRedirect(loginRequest)}
        style={{
          padding: "0.75rem 2rem",
          backgroundColor: "#1976d2",
          color: "white",
          border: "none",
          borderRadius: "8px",
          fontSize: "1rem",
          cursor: "pointer",
        }}
      >
        Sign in with Microsoft
      </button>
    </div>
  );
}

function AuthenticatedApp() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* Landing page — shows authorized use case tiles */}
            <Route path="/" element={<LandingPage />} />

            {/* Use case routes — each guarded by RequireRole */}
            <Route
              path="/doors"
              element={
                <RequireRole role="DOORS.User">
                  <DoorsPage />
                </RequireRole>
              }
            />
            <Route
              path="/sharepoint"
              element={
                <RequireRole role="SharePoint.User">
                  <SharePointPage />
                </RequireRole>
              }
            />
            <Route
              path="/pmt"
              element={
                <RequireRole role="PMT.User">
                  <PMTPage />
                </RequireRole>
              }
            />

            {/* 403 page */}
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Catch-all */}
            <Route
              path="*"
              element={
                <div style={{ padding: "2rem", textAlign: "center" }}>
                  <h2>404 — Page Not Found</h2>
                </div>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default function App({
  msalInstance,
}: {
  msalInstance: IPublicClientApplication;
}) {
  return (
    <MsalProvider instance={msalInstance}>
      <AuthenticatedTemplate>
        <AuthenticatedApp />
      </AuthenticatedTemplate>
      <UnauthenticatedTemplate>
        <LoginButton />
      </UnauthenticatedTemplate>
    </MsalProvider>
  );
}
