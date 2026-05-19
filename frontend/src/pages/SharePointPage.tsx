/**
 * SharePoint Page — interface for SharePoint interaction.
 *
 * This page is only accessible to users with the SharePoint.User role.
 */
import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";

interface SharePointSite {
  id: string;
  name: string;
  url: string;
}

export default function SharePointPage() {
  const { getAccessToken } = useAuth();
  const [sites, setSites] = useState<SharePointSite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchSites() {
      try {
        const token = await getAccessToken();
        const res = await fetch("/api/sharepoint/sites", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error(`Failed: ${res.status}`);

        const data = await res.json();
        if (!cancelled) setSites(data.sites);
      } catch (err) {
        console.error("Failed to fetch SharePoint sites:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchSites();
    return () => { cancelled = true; };
  }, [getAccessToken]);

  return (
    <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1>📄 SharePoint</h1>
      <p style={{ color: "#666", marginBottom: "1.5rem" }}>
        Access and interact with SharePoint sites and documents.
      </p>

      {loading ? (
        <p>Loading sites...</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {sites.map((site) => (
            <div
              key={site.id}
              style={{
                padding: "1rem 1.5rem",
                border: "1px solid #e0e0e0",
                borderRadius: "8px",
                backgroundColor: "#fff",
              }}
            >
              <h3 style={{ margin: "0 0 0.25rem" }}>{site.name}</h3>
              <p style={{ margin: 0, color: "#1976d2", fontSize: "0.875rem" }}>
                {site.url}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
