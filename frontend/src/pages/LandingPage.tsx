/**
 * Landing Page — displays use case tiles based on the user's roles.
 *
 * The tiles are data-driven from the /api/me response (no hardcoded if/else).
 * Each tile links to the corresponding use case page.
 */
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import type { UseCase } from "../types";

const iconMap: Record<string, string> = {
  doors: "📁",
  sharepoint: "📄",
  pmt: "📊",
};

function UseCaseTile({ usecase }: { usecase: UseCase }) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(usecase.route)}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.75rem",
        padding: "2rem",
        border: "1px solid #e0e0e0",
        borderRadius: "12px",
        backgroundColor: "#fff",
        cursor: "pointer",
        minWidth: "220px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        transition: "transform 0.15s, box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.12)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)";
      }}
    >
      <span style={{ fontSize: "2.5rem" }}>{iconMap[usecase.icon] ?? "🔧"}</span>
      <span style={{ fontSize: "1.25rem", fontWeight: 600 }}>{usecase.label}</span>
      <span style={{ fontSize: "0.875rem", color: "#666", textAlign: "center" }}>
        {usecase.description}
      </span>
    </button>
  );
}

export default function LandingPage() {
  const { user, loading, error } = useAuth();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
        <p>Loading your workspace...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "2rem", color: "red" }}>
        <h2>Error</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div style={{ padding: "2rem", maxWidth: "1000px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "0.5rem" }}>Welcome, {user.name}</h1>
      <p style={{ color: "#666", marginBottom: "2rem" }}>
        Select a tool to get started. You have access to{" "}
        {user.usecases.length} use case{user.usecases.length !== 1 ? "s" : ""}.
      </p>

      {user.usecases.length === 0 ? (
        <div
          style={{
            padding: "2rem",
            backgroundColor: "#fff3cd",
            borderRadius: "8px",
            border: "1px solid #ffc107",
          }}
        >
          <p>
            You do not have access to any tools. Please contact your administrator
            to request access.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "1.5rem",
          }}
        >
          {user.usecases.map((uc) => (
            <UseCaseTile key={uc.key} usecase={uc} />
          ))}
        </div>
      )}
    </div>
  );
}
