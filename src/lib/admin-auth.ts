/** Comma-separated admin emails (client: VITE_ADMIN_EMAILS, server: ADMIN_EMAILS). */
export function parseAdminEmails(raw: string | undefined): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** Comma-separated Clerk user IDs (client: VITE_ADMIN_CLERK_USER_IDS, server: ADMIN_CLERK_USER_IDS). */
export function parseAdminClerkUserIds(raw: string | undefined): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

export function getClientAdminEmails(): string[] {
  return parseAdminEmails(import.meta.env.VITE_ADMIN_EMAILS);
}

export function getClientAdminClerkUserIds(): string[] {
  return parseAdminClerkUserIds(import.meta.env.VITE_ADMIN_CLERK_USER_IDS);
}