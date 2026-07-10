import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { College } from "@/data/colleges";

const adminSessionSchema = z.object({
  clerkUserId: z.string().min(1),
  email: z.string().email(),
});

const collegePayloadSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  city: z.string(),
  state: z.string(),
  type: z.enum(["Public", "Private", "Deemed"]),
  rating: z.number(),
  ranking: z.number(),
  established: z.number(),
  feesPerYear: z.number(),
  courses: z.array(z.string()),
  tags: z.array(z.string()),
  about: z.string(),
  placement: z.object({
    avgPackage: z.number(),
    highestPackage: z.number(),
    placementRate: z.number(),
    topRecruiters: z.array(z.string()),
  }),
  contact: z.object({
    address: z.string(),
    phone: z.string(),
    email: z.string(),
    website: z.string(),
  }),
  accent: z.enum(["primary", "coral", "mint", "amber"]),
  coverImageUrl: z.string().optional(),
  galleryImageUrls: z.array(z.string()).optional(),
});

export const upsertCollegeAdmin = createServerFn({ method: "POST" })
  .inputValidator(
    adminSessionSchema.extend({
      college: collegePayloadSchema,
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const college = data.college as College;
    const { error } = await supabase.from("colleges").upsert(
      {
        id: college.id,
        payload: college,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) throw new Error(error.message);
    return { ok: true, id: college.id };
  });

export const deleteCollegeAdmin = createServerFn({ method: "POST" })
  .inputValidator(
    adminSessionSchema.extend({
      collegeId: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("colleges").delete().eq("id", data.collegeId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listCollegesAdmin = createServerFn({ method: "GET" })
  .inputValidator(adminSessionSchema)
  .handler(async ({ data }): Promise<College[]> => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const { data: rows, error } = await supabase
      .from("colleges")
      .select("id, payload")
      .order("id", { ascending: true });
    if (error) throw new Error(error.message);
    return (rows ?? []).map((r) => ({ ...(r.payload as College), id: r.id }));
  });

export const importCollegesCsvAdmin = createServerFn({ method: "POST" })
  .inputValidator(
    adminSessionSchema.extend({
      colleges: z.array(collegePayloadSchema).min(1).max(500),
    }),
  )
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });
    const supabase = getSupabaseAdminClient();
    const now = new Date().toISOString();
    const rows = data.colleges.map((college) => ({
      id: college.id,
      payload: college as College,
      updated_at: now,
    }));
    const { error } = await supabase.from("colleges").upsert(rows, { onConflict: "id" });
    if (error) throw new Error(error.message);
    return { ok: true, imported: rows.length };
  });
