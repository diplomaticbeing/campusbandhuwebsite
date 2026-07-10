import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  ALLOWED_COLLEGE_IMAGE_TYPES,
  COLLEGE_IMAGES_BUCKET,
  MAX_COLLEGE_IMAGE_BYTES,
} from "@/lib/college-images";

const adminSessionSchema = z.object({
  clerkUserId: z.string().min(1),
  email: z.string().email(),
});

const uploadSchema = adminSessionSchema.extend({
  collegeId: z.string().min(1).regex(/^[a-z0-9-]+$/),
  kind: z.enum(["cover", "gallery"]),
  contentType: z.enum(ALLOWED_COLLEGE_IMAGE_TYPES),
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

function buildObjectPath(collegeId: string, kind: "cover" | "gallery", ext: string): string {
  if (kind === "cover") return `${collegeId}/cover.${ext}`;
  const stamp = Date.now();
  const rand = Math.random().toString(36).slice(2, 9);
  return `${collegeId}/gallery/${stamp}-${rand}.${ext}`;
}

export const uploadCollegeImageAdmin = createServerFn({ method: "POST" })
  .inputValidator(uploadSchema)
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });

    const buffer = Buffer.from(data.fileBase64, "base64");
    if (buffer.length > MAX_COLLEGE_IMAGE_BYTES) {
      throw new Error("Image must be 5 MB or smaller");
    }
    if (buffer.length === 0) throw new Error("Empty image file");

    const ext = extFromContentType(data.contentType);
    const objectPath = buildObjectPath(data.collegeId, data.kind, ext);
    const supabase = getSupabaseAdminClient();

    const { error } = await supabase.storage.from(COLLEGE_IMAGES_BUCKET).upload(objectPath, buffer, {
      contentType: data.contentType,
      upsert: data.kind === "cover",
    });
    if (error) throw new Error(error.message);

    const { data: urlData } = supabase.storage.from(COLLEGE_IMAGES_BUCKET).getPublicUrl(objectPath);
    return { publicUrl: urlData.publicUrl, storagePath: objectPath, kind: data.kind };
  });

export const removeCollegeImageAdmin = createServerFn({ method: "POST" })
  .inputValidator(removeSchema)
  .handler(async ({ data }) => {
    const { assertAdminSession } = await import("@/fn/admin-auth.server");
    const { getSupabaseAdminClient } = await import("@/lib/supabase-admin.server");
    await assertAdminSession({ clerkUserId: data.clerkUserId, email: data.email });

    if (
      data.storagePath.includes("..") ||
      !/^[a-z0-9-]+\/(cover\.(jpg|jpeg|png|webp)|gallery\/[a-z0-9.-]+)$/.test(data.storagePath)
    ) {
      throw new Error("Invalid storage path");
    }

    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.storage.from(COLLEGE_IMAGES_BUCKET).remove([data.storagePath]);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
