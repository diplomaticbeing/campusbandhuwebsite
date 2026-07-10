export const COLLEGE_IMAGES_BUCKET = "college-images";

export const MAX_COLLEGE_IMAGE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_COLLEGE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type CollegeImageKind = "cover" | "gallery";

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Could not read file"));
        return;
      }
      const base64 = result.includes(",") ? result.split(",")[1]! : result;
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

/** Extract object path inside `college-images` from a Supabase public URL. */
export function storagePathFromCollegeImageUrl(publicUrl: string): string | null {
  const marker = `/storage/v1/object/public/${COLLEGE_IMAGES_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split("?")[0] ?? "");
}
