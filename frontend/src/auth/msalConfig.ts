/**
 * MSAL (Microsoft Authentication Library) configuration for Entra ID SSO.
 *
 * Update AZURE_CLIENT_ID and AZURE_TENANT_ID with your App Registration values.
 */
import { Configuration, LogLevel } from "@azure/msal-browser";

const AZURE_CLIENT_ID = "172a5684-5c19-404f-a01a-a1d3bb538964";
const AZURE_TENANT_ID = import.meta.env.VITE_AZURE_TENANT_ID || "YOUR_TENANT_ID";

export const msalConfig: Configuration = {
  auth: {
    clientId: AZURE_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${AZURE_TENANT_ID}`,
    redirectUri: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: "sessionStorage",
  },
  system: {
    loggerOptions: {
      logLevel: LogLevel.Warning,
      loggerCallback: (_level, message, containsPii) => {
        if (!containsPii) {
          console.log(message);
        }
      },
    },
  },
};

/**
 * Scopes requested during login.
 * "openid" and "profile" provide the ID token with user info and roles.
 */
export const loginRequest = {
  scopes: ["openid", "profile"],
};

/**
 * Scopes for calling the backend API.
 * Uses the client ID as the audience — the ID token (which contains roles)
 * is used as the Bearer token for our own backend.
 */
export const apiRequest = {
  scopes: [`${AZURE_CLIENT_ID}/.default`],
};
