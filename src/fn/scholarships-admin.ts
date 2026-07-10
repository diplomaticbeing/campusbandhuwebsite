import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Scholarship } from "@/data/extras";

const adminSessionSchema = z.object({
  clerkUserId: z.string().min(1),
  email: z.string().email(),
});

const scholarshipPayloadSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  provider: z.string(),
  amount: z.string(),
  level: z.enum(["UG", "PG", "Both"]),
  category: z.enum(["Merit", "Need", "Minority", "Sports", "Women"]),
  deadline: z.string(),
  eligibility: z.string(),
  coverImageUrl: z.string().optional(),
});

export const upsertScholarshipAdmin = createServerFn({ method: "POST" })
  .inputValidator(
    adminSessionSchema.extend({
      scholarship: scholarshipPayloadSchema,
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const scholarship = data.scholarship as Scholarship;
    const { error } = await supabase.from("scholarships").upsert(
      {
        id: scholarship.id,
        payload: scholarship,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) throw new Error(error.message);
    return { ok: true, id: scholarship.id };
  });

export const deleteScholarshipAdmin = createServerFn({ method: "POST" })
  .inputValidator(
    adminSessionSchema.extend({
      scholarshipId: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("scholarships").delete().eq("id", data.scholarshipId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listScholarshipsAdmin = createServerFn({ method: "GET" })
  .inputValidator(adminSessionSchema)
  .handler(async ({ data }): Promise<Scholarship[]> => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const { data: rows, error } = await supabase
      .from("scholarships")
      .select("id, payload")
      .order("id", { ascending: true });
    if (error) throw new Error(error.message);
    return (rows ?? []).map((r) => ({ ...(r.payload as Scholarship), id: r.id }));
  });

export const importScholarshipsCsvAdmin = createServerFn({ method: "POST" })
  .inputValidator(
    adminSessionSchema.extend({
      scholarships: z.array(scholarshipPayloadSchema).min(1).max(500),
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const now = new Date().toISOString();
    const rows = data.scholarships.map((scholarship) => ({
      id: scholarship.id,
      payload: scholarship as Scholarship,
      updated_at: now,
    }));
    const { error } = await supabase.from("scholarships").upsert(rows, { onConflict: "id" });
    if (error) throw new Error(error.message);
    return { ok: true, imported: rows.length };
  });
