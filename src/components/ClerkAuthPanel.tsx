import { useEffect, useState, type ReactNode } from "react";
import { ClerkLoaded, ClerkLoading } from "@clerk/react";
import {
  clerkDashboardPathHints,
  getClerkCustomDomainMismatch,
} from "@/lib/clerk-auth";

const LOAD_TIMEOUT_MS = 12_000;

type Props = {
  mode: "sign-in" | "sign-up";
  children: ReactNode;
};

function ClerkAuthTroubleshooting({ mode }: { mode: "sign-in" | "sign-up" }) {
  const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim() ?? "";
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const mismatch = getClerkCustomDomainMismatch(publishableKey);
  const paths = clerkDashboardPathHints(origin);
  const isLiveKey = publishableKey.startsWith("pk_live_");

  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-left space-y-3 max-w-md">
      <p className="text-sm font-semibold text-foreground">
        {mode === "sign-in" ? "Sign-in" : "Sign-up"} could not load
      </p>
      {mismatch ? (
        <p className="text-xs text-muted-foreground">
          Your <code className="text-foreground">pk_live_</code> key is for{" "}
          <code className="text-foreground">campusbandhu.com</code>, but this page is on{" "}
          <code className="text-foreground">{mismatch.currentOrigin}</code>. Set{" "}
          <code className="text-foreground">VITE_CLERK_PUBLISHABLE_KEY_FALLBACK</code> to your{" "}
          <code className="text-foreground">pk_test_…</code> key for local dev, or open{" "}
          <a href="https://campusbandhu.com/sign-in" className="text-primary underline">
            campusbandhu.com/sign-in
          </a>
          .
        </p>
      ) : isLiveKey ? (
        <p className="text-xs text-muted-foreground">
          Production Clerk keys need your custom domain DNS (e.g.{" "}
          <code className="text-foreground">clerk.campusbandhu.com</code>) and Google OAuth
          credentials in the Clerk Dashboard. Until that is ready, use a{" "}
          <code className="text-foreground">pk_test_</code> key on Vercel.
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Check <code className="text-foreground">VITE_CLERK_PUBLISHABLE_KEY</code> on Vercel and
          redeploy. Google sign-in also needs SSO → Google enabled in the Clerk Dashboard.
        </p>
      )}
      <div className="text-xs text-muted-foreground">
        <p>In Clerk → Configure → Paths, allow:</p>
        <ul className="mt-1 list-disc pl-5 space-y-0.5">
          {paths.map((p) => (
            <li key={p}>
              <code className="text-foreground">{p}</code>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-muted-foreground">
        Set <code className="text-foreground">VITE_APP_URL={origin}</code> on Vercel, then redeploy.
      </p>
    </div>
  );
}

/** Wraps Clerk sign-in / sign-up with a loading state and timeout troubleshooting UI. */
export function ClerkAuthPanel({ mode, children }: Props) {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setTimedOut(true), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <>
      <ClerkLoading>
        <div className="py-12 space-y-4 flex flex-col items-center">
          <p className="text-sm text-muted-foreground">
            Loading {mode === "sign-in" ? "sign-in" : "sign-up"}…
          </p>
          {timedOut ? <ClerkAuthTroubleshooting mode={mode} /> : null}
        </div>
      </ClerkLoading>
      <ClerkLoaded>{children}</ClerkLoaded>
    </>
  );
}
