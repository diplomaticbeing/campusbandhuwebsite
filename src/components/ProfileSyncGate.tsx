import { useAuth } from "@clerk/react";
import { SupabaseProfileSync } from "@/components/SupabaseProfileSync";

/** Runs profile sync only for signed-in users — saves work for guests browsing colleges. */
export function ProfileSyncGate() {
  const { isSignedIn, isLoaded } = useAuth();
  if (!isLoaded || !isSignedIn) return null;
  return <SupabaseProfileSync />;
}
