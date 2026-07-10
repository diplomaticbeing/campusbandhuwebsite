import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useUser } from "@clerk/react";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  clearLocalShortlistOnly,
  defaultUserAppData,
  hasMeaningfulUserAppData,
  mergeUserAppData,
  parseUserAppData,
  readLocalUserAppData,
  writeLocalUserAppData,
  type UserAppDataV1,
} from "@/lib/profile-user-data";

function logProfileSaveError(context: string, err: { message: string; code?: string; hint?: string }) {
  console.warn(`[SupabaseProfileSync] ${context}:`, err.message, err.code ?? "", err.hint ?? "");
}

function collegeIdsFromSavedClgColumn(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === "string");
}

function clerkIdentityFromUser(user: NonNullable<ReturnType<typeof useUser>["user"]>) {
  return {
    email: user.primaryEmailAddress?.emailAddress ?? null,
    displayName: user.fullName ?? user.username ?? null,
    avatarUrl: user.imageUrl ?? null,
  };
}

async function upsertFullProfile(
  clerkUserId: string,
  identity: {
    email: string | null;
    displayName: string | null;
    avatarUrl: string | null;
  },
  userData: UserAppDataV1,
) {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("profiles").upsert(
    {
      clerk_user_id: clerkUserId,
      email: identity.email,
      display_name: identity.displayName,
      avatar_url: identity.avatarUrl,
      user_data: userData,
      saved_clg: userData.shortlist_college_ids,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "clerk_user_id" },
  );
  if (error) {
    logProfileSaveError("save profile + user_data", error);
    const msg = `${error.message ?? ""} ${error.hint ?? ""}`;
    if (/user_data/i.test(msg)) {
      console.warn(
        "[SupabaseProfileSync] If column user_data is missing, run collagequest/supabase/migrations/002_profiles_user_data.sql in Supabase → SQL.",
      );
    }
    if (/saved_clg/i.test(msg)) {
      console.warn(
        "[SupabaseProfileSync] If column saved_clg is missing, run collagequest/supabase/migrations/003_profiles_saved_clg.sql in Supabase → SQL.",
      );
    }
    return false;
  }
  return true;
}

function resolveMergedUserData(
  row: { user_data: unknown; saved_clg?: unknown } | null,
): UserAppDataV1 {
  let remote = parseUserAppData(row?.user_data);
  const fromSavedCol = collegeIdsFromSavedClgColumn(row?.saved_clg);
  if (remote.shortlist_college_ids.length === 0 && fromSavedCol.length > 0) {
    remote = { ...remote, shortlist_college_ids: fromSavedCol };
  }
  const local = readLocalUserAppData();
  const rM = hasMeaningfulUserAppData(remote);
  const lM = hasMeaningfulUserAppData(local);

  if (rM && lM) return mergeUserAppData(remote, local);
  if (rM) return remote;
  if (lM) return local;
  return defaultUserAppData();
}

/**
 * Syncs Clerk identity + shortlist / compare / recents (`profiles.user_data` + `profiles.saved_clg`) to Supabase.
 * One pipeline avoids races between separate Clerk-only upserts and user-data hydration.
 */
export function SupabaseProfileSync() {
  const { user, isLoaded } = useUser();
  const clerkIdRef = useRef<string | null>(null);
  const prevClerkIdRef = useRef<string | null>(null);
  const identityRef = useRef<{
    email: string | null;
    displayName: string | null;
    avatarUrl: string | null;
  } | null>(null);

  const identityKey = useMemo(() => {
    if (!user) return "";
    const id = clerkIdentityFromUser(user);
    return `${id.email ?? ""}|${id.displayName ?? ""}|${id.avatarUrl ?? ""}`;
  }, [user]);

  useLayoutEffect(() => {
    clerkIdRef.current = user?.id ?? null;
    identityRef.current = user ? clerkIdentityFromUser(user) : null;
  }, [user, identityKey]);

  useEffect(() => {
    if (!isLoaded) return;
    const prev = prevClerkIdRef.current;
    if (prev && !user?.id) {
      clearLocalShortlistOnly();
    }
    prevClerkIdRef.current = user?.id ?? null;
  }, [isLoaded, user?.id]);

  useEffect(() => {
    if (!isSupabaseConfigured || !isLoaded || !user?.id) return;

    const uid = user.id;
    let cancelled = false;

    void (async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data: row, error } = await supabase
          .from("profiles")
          .select("user_data, saved_clg")
          .eq("clerk_user_id", uid)
          .maybeSingle();

        if (cancelled || clerkIdRef.current !== uid) return;

        const identity = identityRef.current;
        if (!identity) return;

        let next: UserAppDataV1;

        if (error) {
          logProfileSaveError("fetch user_data", error);
          // Still push Clerk identity + local app data when fetch fails (e.g. missing column / network).
          next = resolveMergedUserData(null);
        } else {
          next = resolveMergedUserData(row);
        }

        if (hasMeaningfulUserAppData(next)) {
          writeLocalUserAppData(next);
        }

        await upsertFullProfile(uid, identity, next);
      } catch (e) {
        console.warn("[SupabaseProfileSync] hydrate", e);
        const identity = identityRef.current;
        if (identity && clerkIdRef.current === uid) {
          await upsertFullProfile(uid, identity, readLocalUserAppData());
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, user?.id, identityKey]);

  useEffect(() => {
    if (!isSupabaseConfigured || !isLoaded || !user?.id) return;

    let t: ReturnType<typeof setTimeout> | undefined;

    const flush = () => {
      t = undefined;
      const id = clerkIdRef.current;
      const identity = identityRef.current;
      if (!id || !identity) return;
      void upsertFullProfile(id, identity, readLocalUserAppData());
    };

    const schedule = () => {
      if (t) clearTimeout(t);
      t = setTimeout(flush, 600);
    };

    window.addEventListener("cq:storage", schedule);

    return () => {
      window.removeEventListener("cq:storage", schedule);
      if (t) {
        clearTimeout(t);
        const id = clerkIdRef.current;
        const identity = identityRef.current;
        if (id && identity) void upsertFullProfile(id, identity, readLocalUserAppData());
      }
    };
  }, [isLoaded, user?.id, identityKey]);

  return null;
}
