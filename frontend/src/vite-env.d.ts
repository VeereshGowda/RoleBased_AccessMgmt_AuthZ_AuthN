/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AZURE_TENANT_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
