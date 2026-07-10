import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  ALLOWED_SCHOLARSHIP_IMAGE_TYPES,
  MAX_SCHOLARSHIP_IMAGE_BYTES,
  SCHOLARSHIP_IMAGES_BUCKET,
} from "@/lib/scholarship-images";

const adminSessionSchema = z.object({
  clerkUserId: z.string().min(1),
  email: z.string().email(),
});

const uploadSchema = adminSessionSchema.extend({
  scholarshipId: z.string().min(1).regex(/^[a-z0-9-]+$/),
  contentType: z.enum(ALLOWED_SCHOLARSHIP_IMAGE_TYPES),
  fileBase64: z.string().min(1),
  fileName: z.string().min(1).max(200),
});

const removeSchema = adminSessionSchema.extend({
  storagePath: z.string().min(1),
});

function extFromContentType(contentType: string): string {
  if (contentType === "image/png") return "png";
  if (contentType === "image/webp") return "webp";
  return "jpg";
}

function buildCoverPath(scholarshipId: string, ext: string): string {
  return `${scholarshipId}/cover.${ext}`;
}

export const uploadScholarshipCoverAdmin = createServerFn({ method: "POST" })
  .inputValidator(uploadSchema)
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });

    const buffer = Buffer.from(data.fileBase64, "base64");
    if (buffer.length > MAX_SCHOLARSHIP_IMAGE_BYTES) {
      throw new Error("Image must be 5 MB or smaller");
    }
    if (buffer.length === 0) throw new Error("Empty image file");

    const ext = extFromContentType(data.contentType);
    const objectPath = buildCoverPath(data.scholarshipId, ext);
    const supabase = getSupabaseAdminClient();

    const { error } = await supabase.storage.from(SCHOLARSHIP_IMAGES_BUCKET).upload(objectPath, buffer, {
      contentType: data.contentType,
      upsert: true,
    });
    if (error) throw new Error(error.message);

    const { data: urlData } = supabase.storage.from(SCHOLARSHIP_IMAGES_BUCKET).getPublicUrl(objectPath);
    return { publicUrl: urlData.publicUrl, storagePath: objectPath };
  });

export const removeScholarshipCoverAdmin = createServerFn({ method: "POST" })
  .inputValidator(removeSchema)
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });

    if (
      data.storagePath.includes("..") ||
      !/^[a-z0-9-]+\/cover\.(jpg|jpeg|png|webp)$/.test(data.storagePath)
    ) {
      throw new Error("Invalid storage path");
    }

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.storage.from(SCHOLARSHIP_IMAGES_BUCKET).remove([data.storagePath]);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
