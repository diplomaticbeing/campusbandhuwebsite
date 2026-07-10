import { parsePublishableKey } from "@clerk/shared/keys";

/** App auth routes — keep in sync with Clerk Dashboard → Paths. */
export const CLERK_SIGN_IN_URL = "/sign-in";
export const CLERK_SIGN_UP_URL = "/sign-up";
export const CLERK_SSO_CALLBACK_URL = "/sso-callback";
export const CLERK_AFTER_AUTH_URL = "/";

/** Local dev origins for Clerk redirect validation. */
export const CLERK_DEV_REDIRECT_ORIGINS = [
  "http://localhost:8080",
  "http://localhost:5173",
  "http://127.0.0.1:8080",
  "http://127.0.0.1:5173",
] as const;

/** Production site origins — keep in sync with Clerk Dashboard → Paths. */
export const CLERK_PRODUCTION_ORIGINS = [
  "https://campusbandhu.com",
  "https://www.campusbandhu.com",
] as const;

export function clerkPublishableKeyLooksValid(key: string): boolean {
  return /^pk_(test|live)_/.test(key.trim());
}

/**
 * Origins Clerk may redirect to after sign-in / OAuth.
 * Includes the current browser origin and optional VITE_APP_URL (set on Vercel).
 */
export function getClerkAllowedRedirectOrigins(): string[] {
  const origins = new Set<string>([
    ...CLERK_DEV_REDIRECT_ORIGINS,
    ...CLERK_PRODUCTION_ORIGINS,
  ]);

  const appUrl = import.meta.env.VITE_APP_URL?.trim();
  if (appUrl) {
    try {
      origins.add(new URL(appUrl).origin);
    } catch {
      /* ignore invalid VITE_APP_URL */
    }
  }

  if (typeof window !== "undefined" && window.location?.origin) {
    origins.add(window.location.origin);
  }

  return [...origins];
}

/** Clerk Dashboard → Paths: add these for each deployment origin. */
export function clerkDashboardPathHints(origin = "http://localhost:8080"): string[] {
  const base = origin.replace(/\/$/, "");
  return [
    `${base}${CLERK_SIGN_IN_URL}`,
    `${base}${CLERK_SIGN_UP_URL}`,
    `${base}${CLERK_SSO_CALLBACK_URL}`,
    `${base}${CLERK_SIGN_IN_URL}/sso-callback`,
    `${base}${CLERK_SIGN_UP_URL}/sso-callback`,
    `${base}${CLERK_AFTER_AUTH_URL}`,
  ];
}

/**
 * Optional explicit script URLs (only if Clerk support provides them).
 * By default @clerk/react loads the correct CDN URLs from the publishable key.
 */
export function getClerkOfficialCdnUrls(publishableKey: string): {
  clerkJSUrl: string;
  clerkUIUrl: string;
} | null {
  const parsed = parsePublishableKey(publishableKey.trim());
  if (!parsed?.frontendApi) return null;
  const host = parsed.frontendApi;
  return {
    clerkJSUrl: `https://${host}/npm/@clerk/clerk-js@6/dist/clerk.browser.js`,
    clerkUIUrl: `https://${host}/npm/@clerk/ui@1/dist/ui.browser.js`,
  };
}

export function getClerkFrontendApiHost(publishableKey: string): string | null {
  return parsePublishableKey(publishableKey.trim())?.frontendApi ?? null;
}

/**
 * pk_live keys for a custom domain (e.g. clerk.campusbandhu.com) only work once DNS is live.
 * On collagequest.vercel.app this mismatch blocks Clerk (and Google) from loading.
 */
export function getClerkCustomDomainMismatch(publishableKey: string): {
  frontendApi: string;
  currentOrigin: string;
} | null {
  if (!publishableKey.startsWith("pk_live_")) return null;
  const frontendApi = getClerkFrontendApiHost(publishableKey);
  if (!frontendApi || frontendApi.endsWith(".accounts.dev")) return null;
  if (typeof window === "undefined") return null;

  const currentOrigin = window.location.origin;
  const siteDomain = frontendApi.replace(/^clerk\./, "");
  if (currentOrigin.includes(siteDomain)) return null;

  return { frontendApi, currentOrigin };
}

export type ClerkKeyResolution =
  | { key: string; source: "primary" | "fallback" }
  | {
      key: "";
      blocked: { frontendApi: string; currentOrigin: string };
    };

/**
 * pk_live keys load scripts from clerk.yourdomain.com.
 * On localhost / vercel.app, use VITE_CLERK_PUBLISHABLE_KEY_FALLBACK (pk_test) for dev.
 */
export function resolveClerkPublishableKey(): ClerkKeyResolution {
  const primary = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim() ?? "";
  const fallback =
    import.meta.env.VITE_CLERK_PUBLISHABLE_KEY_FALLBACK?.trim() ??
    import.meta.env.VITE_CLERK_PUBLISHABLE_KEY_DEV?.trim() ??
    "";

  if (!primary) {
    return fallback
      ? { key: fallback, source: "fallback" }
      : { key: "", blocked: { frontendApi: "unknown", currentOrigin: "" } };
  }

  const mismatch = getClerkCustomDomainMismatch(primary);
  if (mismatch) {
    if (fallback) return { key: fallback, source: "fallback" };
    return {
      key: "",
      blocked: {
        frontendApi: mismatch.frontendApi,
        currentOrigin: mismatch.currentOrigin,
      },
    };
  }

  return { key: primary, source: "primary" };
}
