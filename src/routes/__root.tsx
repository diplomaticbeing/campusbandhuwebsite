import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { ProfileSyncGate } from "@/components/ProfileSyncGate";
import { FirstVisitGate } from "@/components/leads/FirstVisitGate";
import { AuthPromptProvider } from "@/components/AuthPromptProvider";
import { ClerkRootProvider } from "@/components/ClerkRootProvider";
import {
  clerkDashboardPathHints,
  clerkPublishableKeyLooksValid,
  resolveClerkPublishableKey,
} from "@/lib/clerk-auth";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ClerkConfigError({
  blocked,
}: {
  blocked?: { frontendApi: string; currentOrigin: string };
}) {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:8080";
  const paths = clerkDashboardPathHints(origin);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-lg text-center space-y-3">
        <h1 className="text-xl font-bold text-foreground">
          {blocked ? "Clerk production domain is not live yet" : "Clerk is not configured"}
        </h1>
        {blocked ? (
          <p className="text-sm text-muted-foreground text-left">
            Your <code className="text-foreground">pk_live_</code> key is for{" "}
            <code className="text-foreground">campusbandhu.com</code>. On localhost, add{" "}
            <code className="text-foreground">VITE_CLERK_PUBLISHABLE_KEY_FALLBACK</code> with your{" "}
            <code className="text-foreground">pk_test_…</code> key in{" "}
            <code className="text-foreground">.env.local</code> and restart the dev server.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            After switching Clerk accounts, paste the new publishable key from Clerk → API keys into{" "}
            <code className="text-foreground">.env.local</code> and Vercel as{" "}
            <code className="text-foreground">VITE_CLERK_PUBLISHABLE_KEY</code>, then restart dev or
            redeploy.
          </p>
        )}
        <div className="text-xs text-muted-foreground text-left">
          <p>In Clerk → Configure → Paths, allow these URLs:</p>
          <ul className="mt-2 list-disc pl-5 space-y-1">
            {paths.map((p) => (
              <li key={p}>
                <code className="text-foreground">{p}</code>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CampusBandhu" },
      { name: "description", content: "Find your perfect college" },
      { name: "author", content: "Vivek Choudhary" },
      { property: "og:title", content: "CampusBandhu" },
      { property: "og:description", content: "Find your perfect college" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "CampusBandhu" },
      { name: "twitter:description", content: "Find your perfect college" },
      {
        property: "og:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/07baee05-1872-49ee-8233-1d35adf5ae3c",
      },
      {
        name: "twitter:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/07baee05-1872-49ee-8233-1d35adf5ae3c",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/png", href: "/campusbandhu-icon.png" },
      { rel: "apple-touch-icon", href: "/campusbandhu-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 30 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  const resolved = resolveClerkPublishableKey();

  if ("blocked" in resolved) {
    return <ClerkConfigError blocked={resolved.blocked} />;
  }

  if (!clerkPublishableKeyLooksValid(resolved.key)) {
    return <ClerkConfigError />;
  }

  return (
    <ClerkRootProvider publishableKey={resolved.key}>
      <QueryClientProvider client={queryClient}>
        <AuthPromptProvider>
          <ProfileSyncGate />
          <FirstVisitGate />
          <Outlet />
          <Toaster richColors position="top-center" />
        </AuthPromptProvider>
      </QueryClientProvider>
    </ClerkRootProvider>
  );
}
