/**
 * Unauthorized (403) Page — displayed when a user tries to access a use case
 * they don't have an App Role for.
 */
import { useNavigate } from "react-router-dom";

export default function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        textAlign: "center",
        padding: "2rem",
      }}
    >
      <h1 style={{ fontSize: "4rem", marginBottom: "0.5rem", color: "#d32f2f" }}>
        403
      </h1>
      <h2 style={{ marginBottom: "1rem" }}>Access Denied</h2>
      <p style={{ color: "#666", marginBottom: "2rem", maxWidth: "400px" }}>
        You do not have the required role to access this resource. If you believe
        this is an error, please contact your administrator.
      </p>
      <button
        onClick={() => navigate("/")}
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
        Back to Home
      </button>
    </div>
  );
}
