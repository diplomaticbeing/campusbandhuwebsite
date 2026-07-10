import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { LeadStatus, StudentLeadRow } from "@/lib/leads";

const adminSessionSchema = z.object({
  clerkUserId: z.string().min(1),
  email: z.string().email(),
});

export const listLeadsAdmin = createServerFn({ method: "GET" })
  .inputValidator(adminSessionSchema)
  .handler(async ({ data }): Promise<StudentLeadRow[]> => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const { data: rows, error } = await supabase
      .from("student_leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (rows ?? []) as StudentLeadRow[];
  });

export const updateLeadStatusAdmin = createServerFn({ method: "POST" })
  .inputValidator(
    adminSessionSchema.extend({
      leadId: z.string().uuid(),
      status: z.enum(["new", "contacted", "qualified", "closed"]),
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase
      .from("student_leads")
      .update({ status: data.status as LeadStatus, updated_at: new Date().toISOString() })
      .eq("id", data.leadId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteLeadAdmin = createServerFn({ method: "POST" })
  .inputValidator(
    adminSessionSchema.extend({
      leadId: z.string().uuid(),
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("student_leads").delete().eq("id", data.leadId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
