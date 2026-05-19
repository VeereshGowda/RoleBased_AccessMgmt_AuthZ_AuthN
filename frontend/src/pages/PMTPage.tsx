/**
 * PMT Page — interface for PMT tool interaction.
 *
 * This page is only accessible to users with the PMT.User role.
 */
import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";

interface PMTProject {
  id: string;
  name: string;
  status: string;
}

export default function PMTPage() {
  const { getAccessToken } = useAuth();
  const [projects, setProjects] = useState<PMTProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchProjects() {
      try {
        const token = await getAccessToken();
        const res = await fetch("/api/pmt/projects", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error(`Failed: ${res.status}`);

        const data = await res.json();
        if (!cancelled) setProjects(data.projects);
      } catch (err) {
        console.error("Failed to fetch PMT projects:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchProjects();
    return () => { cancelled = true; };
  }, [getAccessToken]);

  return (
    <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1>📊 PMT Tool</h1>
      <p style={{ color: "#666", marginBottom: "1.5rem" }}>
        Access and interact with the Project Management Tool.
      </p>

      {loading ? (
        <p>Loading projects...</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {projects.map((project) => (
            <div
              key={project.id}
              style={{
                padding: "1rem 1.5rem",
                border: "1px solid #e0e0e0",
                borderRadius: "8px",
                backgroundColor: "#fff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3 style={{ margin: 0 }}>{project.name}</h3>
              <span
                style={{
                  padding: "0.25rem 0.75rem",
                  borderRadius: "12px",
                  fontSize: "0.8rem",
                  backgroundColor: project.status === "active" ? "#e3f2fd" : "#f3e5f5",
                  color: project.status === "active" ? "#1565c0" : "#7b1fa2",
                }}
              >
                {project.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
