/**
 * Layout — top-level layout with navigation bar.
 *
 * The nav bar shows links based on the user's authorized use cases,
 * a user greeting, and a logout button.
 */
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useMsal } from "@azure/msal-react";
import { useAuth } from "../auth/AuthContext";

export default function Layout() {
  const { instance } = useMsal();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    instance.logoutRedirect({ postLogoutRedirectUri: window.location.origin });
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
      {/* Navigation Bar */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 2rem",
          height: "56px",
          backgroundColor: "#1976d2",
          color: "white",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        {/* Left: Logo + use case links */}
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <span
            onClick={() => navigate("/")}
            style={{ fontWeight: 700, fontSize: "1.1rem", cursor: "pointer" }}
          >
            AuthN-AuthZ
          </span>

          {user?.usecases.map((uc) => (
            <span
              key={uc.key}
              onClick={() => navigate(uc.route)}
              style={{
                cursor: "pointer",
                padding: "0.25rem 0.5rem",
                borderRadius: "4px",
                fontSize: "0.9rem",
                backgroundColor:
                  location.pathname.startsWith(uc.route)
                    ? "rgba(255,255,255,0.2)"
                    : "transparent",
              }}
            >
              {uc.label}
            </span>
          ))}
        </div>

        {/* Right: User info + logout */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {user && (
            <span style={{ fontSize: "0.875rem" }}>{user.name}</span>
          )}
          <button
            onClick={handleLogout}
            style={{
              padding: "0.4rem 1rem",
              backgroundColor: "rgba(255,255,255,0.15)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.3)",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "0.85rem",
            }}
          >
            Sign Out
          </button>
        </div>
      </nav>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>
    </div>
  );
}
