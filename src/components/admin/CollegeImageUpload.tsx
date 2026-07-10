import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import {
  ALLOWED_COLLEGE_IMAGE_TYPES,
  fileToBase64,
  MAX_COLLEGE_IMAGE_BYTES,
  storagePathFromCollegeImageUrl,
} from "@/lib/college-images";
import { uploadCollegeImageAdmin, removeCollegeImageAdmin } from "@/fn/college-images-admin";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type Props = {
  collegeId: string;
  coverImageUrl?: string;
  galleryImageUrls?: string[];
  adminSession: { clerkUserId: string; email: string };
  onChange: (images: { coverImageUrl?: string; galleryImageUrls?: string[] }) => void;
};

function pickImages() {
  return {
    accept: ALLOWED_COLLEGE_IMAGE_TYPES.join(","),
    maxBytes: MAX_COLLEGE_IMAGE_BYTES,
  };
}

export function CollegeImageUpload({
  collegeId,
  coverImageUrl,
  galleryImageUrls = [],
  adminSession,
  onChange,
}: Props) {
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<"cover" | "gallery" | null>(null);

  const canUpload = Boolean(collegeId.trim());

  const validateFile = (file: File): boolean => {
    if (!ALLOWED_COLLEGE_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_COLLEGE_IMAGE_TYPES)[number])) {
      toast.error("Use JPEG, PNG, or WebP images only");
      return false;
    }
    if (file.size > MAX_COLLEGE_IMAGE_BYTES) {
      toast.error("Image must be 5 MB or smaller");
      return false;
    }
    return true;
  };

  const uploadFile = async (file: File, kind: "cover" | "gallery") => {
    if (!canUpload) {
      toast.error("Set a college name or ID slug before uploading images");
      return;
    }
    if (!validateFile(file)) return;

    setUploading(kind);
    try {
      const fileBase64 = await fileToBase64(file);
      const result = await uploadCollegeImageAdmin({
        data: {
          ...adminSession,
          collegeId: collegeId.trim(),
          kind,
          contentType: file.type as (typeof ALLOWED_COLLEGE_IMAGE_TYPES)[number],
          fileBase64,
          fileName: file.name,
        },
      });

      if (kind === "cover") {
        onChange({ coverImageUrl: result.publicUrl, galleryImageUrls });
        toast.success("Cover image uploaded");
      } else {
        onChange({
          coverImageUrl,
          galleryImageUrls: [...galleryImageUrls, result.publicUrl],
        });
        toast.success("Gallery image added");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  };

  const removeImage = async (url: string, kind: "cover" | "gallery") => {
    const storagePath = storagePathFromCollegeImageUrl(url);
    if (!storagePath) {
      toast.error("Could not resolve image path");
      return;
    }
    setUploading(kind);
    try {
      await removeCollegeImageAdmin({
        data: { ...adminSession, storagePath },
      });
      if (kind === "cover") {
        onChange({ coverImageUrl: undefined, galleryImageUrls });
      } else {
        onChange({
          coverImageUrl,
          galleryImageUrls: galleryImageUrls.filter((u) => u !== url),
        });
      }
      toast.success("Image removed");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Remove failed");
    } finally {
      setUploading(null);
    }
  };

  const { accept } = pickImages();

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-lg font-bold">Images</h2>
        <p className="text-sm text-muted-foreground">
          Cover photo appears on college cards and the detail page header. Gallery photos show on the
          college profile.
        </p>
      </div>

      {!canUpload && (
        <p className="text-sm text-amber-600 dark:text-amber-400 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2">
          Enter a college name (to generate an ID) before uploading images.
        </p>
      )}

      <div className="space-y-3">
        <Label>Cover image (front / card)</Label>
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          {coverImageUrl ? (
            <div className="relative w-full sm:w-56 aspect-video rounded-xl overflow-hidden border bg-muted">
              <img src={coverImageUrl} alt="Cover" className="h-full w-full object-cover" />
            </div>
          ) : (
            <div className="w-full sm:w-56 aspect-video rounded-xl border border-dashed bg-muted/50 grid place-items-center text-muted-foreground text-xs">
              No cover yet
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <input
              ref={coverInputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void uploadFile(file, "cover");
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={!canUpload || uploading !== null}
              onClick={() => coverInputRef.current?.click()}
            >
              {uploading === "cover" ? (
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
              ) : (
                <Upload className="h-4 w-4 mr-1" />
              )}
              {coverImageUrl ? "Replace cover" : "Upload cover"}
            </Button>
            {coverImageUrl && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full text-destructive"
                disabled={uploading !== null}
                onClick={() => void removeImage(coverImageUrl, "cover")}
              >
                <Trash2 className="h-4 w-4 mr-1" /> Remove
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label>Gallery images</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {galleryImageUrls.map((url) => (
            <div key={url} className="relative aspect-video rounded-xl overflow-hidden border group">
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                className="absolute top-1.5 right-1.5 h-7 w-7 grid place-items-center rounded-full bg-background/90 opacity-0 group-hover:opacity-100 transition shadow"
                disabled={uploading !== null}
                onClick={() => void removeImage(url, "gallery")}
                aria-label="Remove gallery image"
              >
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={!canUpload || uploading !== null}
            onClick={() => galleryInputRef.current?.click()}
            className="aspect-video rounded-xl border border-dashed flex flex-col items-center justify-center gap-1 text-muted-foreground hover:bg-muted/50 transition text-xs font-medium disabled:opacity-50"
          >
            {uploading === "gallery" ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
            Add photo
          </button>
        </div>
        <input
          ref={galleryInputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void uploadFile(file, "gallery");
          }}
        />
      </div>
    </section>
  );
}
