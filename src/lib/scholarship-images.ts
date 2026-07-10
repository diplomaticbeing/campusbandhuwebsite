export {
  ALLOWED_COLLEGE_IMAGE_TYPES as ALLOWED_SCHOLARSHIP_IMAGE_TYPES,
  MAX_COLLEGE_IMAGE_BYTES as MAX_SCHOLARSHIP_IMAGE_BYTES,
  fileToBase64,
} from "@/lib/college-images";

export const SCHOLARSHIP_IMAGES_BUCKET = "scholarship-images";

/** Extract object path inside `scholarship-images` from a Supabase public URL. */
export function storagePathFromScholarshipImageUrl(publicUrl: string): string | null {
  const marker = `/storage/v1/object/public/${SCHOLARSHIP_IMAGES_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split("?")[0] ?? "");
}
