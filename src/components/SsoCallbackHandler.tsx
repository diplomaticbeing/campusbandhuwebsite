import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AuthenticateWithRedirectCallback } from "@clerk/react";
import {
  CLERK_AFTER_AUTH_URL,
  CLERK_SIGN_IN_URL,
  CLERK_SIGN_UP_URL,
} from "@/lib/clerk-auth";

const OAUTH_HANDLED_KEY = "clerk_oauth_callback_handled";

const callbackProps = {
  signInUrl: CLERK_SIGN_IN_URL,
  signUpUrl: CLERK_SIGN_UP_URL,
  signInFallbackRedirectUrl: CLERK_AFTER_AUTH_URL,
  signUpFallbackRedirectUrl: CLERK_AFTER_AUTH_URL,
  signInForceRedirectUrl: CLERK_AFTER_AUTH_URL,
  signUpForceRedirectUrl: CLERK_AFTER_AUTH_URL,
} as const;

/**
 * Clerk's redirect handler runs in useEffect. React StrictMode mounts twice in dev,
 * which double-runs OAuth + Turnstile. Only mount the handler once per tab session.
 */
function OAuthRedirectCallback() {
  const navigate = useNavigate();
  const [skipHandler] = useState(
    () => sessionStorage.getItem(OAUTH_HANDLED_KEY) === "1",
  );

  useEffect(() => {
    if (skipHandler) {
      void navigate({ to: CLERK_AFTER_AUTH_URL, replace: true });
      return;
    }
    sessionStorage.setItem(OAUTH_HANDLED_KEY, "1");
  }, [skipHandler, navigate]);

  if (skipHandler) {
    return null;
  }

  return <AuthenticateWithRedirectCallback {...callbackProps} />;
}

/**
 * Completes OAuth / SSO redirect flows.
 * Mounted at /sso-callback and /sign-in/sso-callback (Clerk path routing).
 */
export function SsoCallbackHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const t = window.setTimeout(() => {
      sessionStorage.removeItem(OAUTH_HANDLED_KEY);
      void navigate({ to: CLERK_AFTER_AUTH_URL, replace: true });
    }, 12_000);
    return () => window.clearTimeout(t);
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-soft px-4">
      <p className="text-sm text-muted-foreground">Completing sign-in…</p>
      <OAuthRedirectCallback />
    </div>
  );
}
