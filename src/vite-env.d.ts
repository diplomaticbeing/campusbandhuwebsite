/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CLERK_PUBLISHABLE_KEY: string;
  /** pk_test fallback while pk_live custom domain (clerk.campusbandhu.com) is offline */
  readonly VITE_CLERK_PUBLISHABLE_KEY_FALLBACK?: string;
  readonly VITE_CLERK_PUBLISHABLE_KEY_DEV?: string;
  readonly VITE_CLERK_JS_URL?: string;
  readonly VITE_CLERK_UI_URL?: string;
  /** Production site URL (e.g. https://your-app.vercel.app) for Clerk OAuth redirects */
  readonly VITE_APP_URL?: string;
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string;
  /** Comma-separated Clerk user IDs allowed to see /admin (UI hint; server enforces allowlist). */
  readonly VITE_ADMIN_CLERK_USER_IDS?: string;
  readonly VITE_ADMIN_EMAILS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
