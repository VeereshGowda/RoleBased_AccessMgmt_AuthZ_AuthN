/**
 * AuthContext — React context that provides the authenticated user's profile,
 * roles, and authorized use cases to all child components.
 *
 * After MSAL SSO completes, this context calls GET /api/me with the Bearer token
 * to fetch the role-based use case list from the backend.
 */
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useMsal, useIsAuthenticated } from "@azure/msal-react";
import { InteractionStatus } from "@azure/msal-browser";
import { apiRequest } from "./msalConfig";
import type { UserProfile } from "../types";

interface AuthContextValue {
  /** The authenticated user's profile and authorized use cases. */
  user: UserProfile | null;
  /** True while the profile is being fetched. */
  loading: boolean;
  /** Error message if profile fetch failed. */
  error: string | null;
  /** Check if the user has a specific role. */
  hasRole: (role: string) => boolean;
  /** Get a fresh access token for API calls. */
  getAccessToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  error: null,
  hasRole: () => false,
  getAccessToken: () => Promise.reject(new Error("Not authenticated")),
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const { instance, accounts, inProgress } = useMsal();
  const isAuthenticated = useIsAuthenticated();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getAccessToken = useCallback(async (): Promise<string> => {
    const account = accounts[0];
    if (!account) throw new Error("No account found");

    const response = await instance.acquireTokenSilent({
      ...apiRequest,
      account,
    });
    return response.accessToken;
  }, [instance, accounts]);

  const hasRole = useCallback(
    (role: string): boolean => {
      return user?.roles.includes(role) ?? false;
    },
    [user],
  );

  useEffect(() => {
    if (!isAuthenticated || inProgress !== InteractionStatus.None) {
      return;
    }

    let cancelled = false;

    async function fetchProfile() {
      try {
        setLoading(true);
        setError(null);

        const token = await getAccessToken();

        const response = await fetch("/api/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          throw new Error(`Profile fetch failed: ${response.status}`);
        }

        const profile: UserProfile = await response.json();

        if (!cancelled) {
          setUser(profile);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, inProgress, getAccessToken]);

  return (
    <AuthContext.Provider
      value={{ user, loading, error, hasRole, getAccessToken }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
