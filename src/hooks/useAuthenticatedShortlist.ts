import { useCallback } from "react";
import { useAuth } from "@clerk/react";
import { useAuthPrompt } from "@/components/AuthPromptProvider";
import { useShortlist } from "@/hooks/useShortlist";

/**
 * Shortlist (heart/save) is account-only. Guests see the login prompt instead of saving.
 * Compare remains public via `useCompare()`.
 */
export function useAuthenticatedShortlist() {
  const { isLoaded, isSignedIn } = useAuth();
  const { requireSignIn } = useAuthPrompt();
  const shortlist = useShortlist();

  const toggle = useCallback(
    (id: string) => {
      if (!isLoaded) return false;
      if (!isSignedIn) {
        requireSignIn("Sign in to save colleges to your shortlist and access them on any device.");
        return false;
      }
      shortlist.toggle(id);
      return true;
    },
    [isLoaded, isSignedIn, requireSignIn, shortlist],
  );

  const has = useCallback(
    (id: string) => isSignedIn && shortlist.has(id),
    [isSignedIn, shortlist],
  );

  const ids = isSignedIn ? shortlist.ids : [];

  return { ids, toggle, has, isSignedIn, isLoaded };
}
