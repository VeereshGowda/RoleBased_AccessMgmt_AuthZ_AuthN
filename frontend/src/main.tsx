/**
 * Application entry point.
 *
 * Initializes the MSAL PublicClientApplication instance and renders the app.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PublicClientApplication, EventType } from "@azure/msal-browser";
import { msalConfig } from "./auth/msalConfig";
import App from "./App";

const msalInstance = new PublicClientApplication(msalConfig);

// Set the first account as active after login (handles redirect flow)
msalInstance.initialize().then(() => {
  const accounts = msalInstance.getAllAccounts();
  if (accounts.length > 0) {
    msalInstance.setActiveAccount(accounts[0]!);
  }

  msalInstance.addEventCallback((event) => {
    if (
      event.eventType === EventType.LOGIN_SUCCESS &&
      event.payload &&
      "account" in event.payload &&
      event.payload.account
    ) {
      msalInstance.setActiveAccount(event.payload.account);
    }
  });

  const rootEl = document.getElementById("root");
  if (!rootEl) throw new Error("Root element not found");

  createRoot(rootEl).render(
    <StrictMode>
      <App msalInstance={msalInstance} />
    </StrictMode>,
  );
});
