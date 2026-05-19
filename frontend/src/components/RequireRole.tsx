/**
 * RequireRole — Route guard component.
 *
 * Wraps a route and only renders children if the user has the required role.
 * Redirects to /unauthorized if the role is missing.
 *
 * Usage:
 *   <Route path="/doors/*" element={<RequireRole role="DOORS.User"><DoorsPage /></RequireRole>} />
 */
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import type { ReactNode } from "react";

interface RequireRoleProps {
  role: string;
  children: ReactNode;
}

export default function RequireRole({ role, children }: RequireRoleProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
        <p>Checking access...</p>
      </div>
    );
  }

  if (!user || !user.roles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}
