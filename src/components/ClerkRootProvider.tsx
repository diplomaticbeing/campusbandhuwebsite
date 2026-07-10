import {
  startTransition,
  useCallback,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react";
import { useRouter } from "@tanstack/react-router";
import { ClerkProvider } from "@clerk/react";
import {
  CLERK_AFTER_AUTH_URL,
  CLERK_SIGN_IN_URL,
  CLERK_SIGN_UP_URL,
  getClerkAllowedRedirectOrigins,
} from "@/lib/clerk-auth";

type ClerkProviderProps = ComponentProps<typeof ClerkProvider>;

type Props = {
  children: ReactNode;
  publishableKey: string;
};

/**
 * ClerkProvider with TanStack Router navigation so sign-in / sign-up redirects stay in-app.
 * Script URLs come from the publishable key unless VITE_CLERK_JS_URL / VITE_CLERK_UI_URL are set.
 */
export function ClerkRootProvider({ children, publishableKey }: Props) {
  const router = useRouter();

  const routerPush = useCallback(
    (to: string) => {
      if (to.startsWith("http://") || to.startsWith("https://")) {
        window.location.assign(to);
        return;
      }
      startTransition(() => {
        void router.navigate({ to });
      });
    },
    [router],
  );

  const routerReplace = useCallback(
    (to: string) => {
      if (to.startsWith("http://") || to.startsWith("https://")) {
        window.location.replace(to);
        return;
      }
      startTransition(() => {
        void router.navigate({ to, replace: true });
      });
    },
    [router],
  );

  const allowedRedirectOrigins = useMemo(() => getClerkAllowedRedirectOrigins(), []);

  const envJsUrl = import.meta.env.VITE_CLERK_JS_URL?.trim();
  const envUiUrl = import.meta.env.VITE_CLERK_UI_URL?.trim();

  const clerkProps: ClerkProviderProps = {
    publishableKey,
    afterSignOutUrl: CLERK_AFTER_AUTH_URL,
    signInUrl: CLERK_SIGN_IN_URL,
    signUpUrl: CLERK_SIGN_UP_URL,
    signInFallbackRedirectUrl: CLERK_AFTER_AUTH_URL,
    signUpFallbackRedirectUrl: CLERK_AFTER_AUTH_URL,
    signInForceRedirectUrl: CLERK_AFTER_AUTH_URL,
    signUpForceRedirectUrl: CLERK_AFTER_AUTH_URL,
    allowedRedirectOrigins,
    routerPush,
    routerReplace,
    ...(envJsUrl ? { __internal_clerkJSUrl: envJsUrl } : {}),
    ...(envUiUrl ? { __internal_clerkUIUrl: envUiUrl } : {}),
  };

  return <ClerkProvider {...clerkProps}>{children}</ClerkProvider>;
}
