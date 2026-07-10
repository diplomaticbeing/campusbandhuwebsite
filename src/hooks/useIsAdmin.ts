import { useUser } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { checkIsAdmin } from "@/fn/admin-auth";

export function useIsAdmin() {
  const { user, isLoaded: clerkLoaded } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? null;
  const clerkUserId = user?.id ?? null;
  const isSignedIn = Boolean(user);

  const { data: isAdmin = false, isFetched } = useQuery({
    queryKey: ["is-admin", clerkUserId],
    queryFn: () =>
      checkIsAdmin({
        data: { clerkUserId: clerkUserId!, email: email! },
      }),
    enabled: clerkLoaded && Boolean(clerkUserId && email),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  return {
    isLoaded: clerkLoaded && (!isSignedIn || isFetched),
    isSignedIn,
    isAdmin: isSignedIn && isAdmin,
    email,
    clerkUserId,
  };
}
