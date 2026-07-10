import { parseAdminClerkUserIds, parseAdminEmails } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-admin.server";

export type AdminSession = {
  clerkUserId: string;
  email: string;
};

export async function isAdminSession(session: AdminSession): Promise<boolean> {
  try {
    await assertAdminSession(session);
    return true;
  } catch {
    return false;
  }
}

export async function assertAdminSession(session: AdminSession): Promise<void> {
  const email = session.email.trim().toLowerCase();
  const clerkUserId = session.clerkUserId.trim();
  if (!email || !clerkUserId) {
    throw new Error("Unauthorized");
  }

  const envEmails = parseAdminEmails(
    process.env.ADMIN_EMAILS ?? process.env.VITE_ADMIN_EMAILS,
  );
  if (envEmails.includes(email)) return;

  const envClerkIds = parseAdminClerkUserIds(
    process.env.ADMIN_CLERK_USER_IDS ?? process.env.VITE_ADMIN_CLERK_USER_IDS,
  );
  if (envClerkIds.includes(clerkUserId)) return;

  const supabase = getSupabaseAdminClient();
  const { data } = await supabase
    .from("admin_users")
    .select("clerk_user_id")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();

  if (data?.clerk_user_id) return;

  throw new Error("Unauthorized — not an admin");
}