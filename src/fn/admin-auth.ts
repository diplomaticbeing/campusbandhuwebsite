import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const adminSessionSchema = z.object({
  clerkUserId: z.string().min(1),
  email: z.string().email(),
});

/** Server-side admin check — same rules as assertAdminSession (env allowlists + admin_users table). */
export const checkIsAdmin = createServerFn({ method: "GET" })
  .inputValidator(adminSessionSchema)
  .handler(async ({ data }): Promise<boolean> => {
    const { isAdminSession } = await import("@/fn/admin-auth.server");
    return isAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
  });
