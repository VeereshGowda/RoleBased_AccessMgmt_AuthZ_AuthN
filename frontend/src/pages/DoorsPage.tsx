/**
 * DOORS Page — interface for DOORS file management.
 *
 * This page is only accessible to users with the DOORS.User role
 * (enforced by the RequireRole wrapper in App.tsx routing).
 */
import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";

interface DoorsFile {
  id: string;
  name: string;
  status: string;
}

export default function DoorsPage() {
  const { getAccessToken } = useAuth();
  const [files, setFiles] = useState<DoorsFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchFiles() {
      try {
        const token = await getAccessToken();
        const res = await fetch("/api/doors/files", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error(`Failed: ${res.status}`);

        const data = await res.json();
        if (!cancelled) setFiles(data.files);
      } catch (err) {
        console.error("Failed to fetch DOORS files:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchFiles();
    return () => { cancelled = true; };
  }, [getAccessToken]);

  return (
    <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1>📁 DOORS</h1>
      <p style={{ color: "#666", marginBottom: "1.5rem" }}>
        Access and upload files to DOORS.
      </p>

      {loading ? (
        <p>Loading files...</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #e0e0e0", textAlign: "left" }}>
              <th style={{ padding: "0.75rem" }}>File Name</th>
              <th style={{ padding: "0.75rem" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                <td style={{ padding: "0.75rem" }}>{file.name}</td>
                <td style={{ padding: "0.75rem" }}>
                  <span
                    style={{
                      padding: "0.25rem 0.75rem",
                      borderRadius: "12px",
                      fontSize: "0.8rem",
                      backgroundColor: file.status === "approved" ? "#e8f5e9" : "#fff3e0",
                      color: file.status === "approved" ? "#2e7d32" : "#ef6c00",
                    }}
                  >
                    {file.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
