import { useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2, Trash2, Upload } from "lucide-react";
import {
  ALLOWED_SCHOLARSHIP_IMAGE_TYPES,
  fileToBase64,
  MAX_SCHOLARSHIP_IMAGE_BYTES,
  storagePathFromScholarshipImageUrl,
} from "@/lib/scholarship-images";
import { uploadScholarshipCoverAdmin, removeScholarshipCoverAdmin } from "@/fn/scholarship-images-admin";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type Props = {
  scholarshipId: string;
  coverImageUrl?: string;
  adminSession: { clerkUserId: string; email: string };
  onChange: (coverImageUrl?: string) => void;
};

export function ScholarshipImageUpload({
  scholarshipId,
  coverImageUrl,
  adminSession,
  onChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const canUpload = Boolean(scholarshipId.trim());
  const accept = ALLOWED_SCHOLARSHIP_IMAGE_TYPES.join(",");

  const validateFile = (file: File): boolean => {
    if (
      !ALLOWED_SCHOLARSHIP_IMAGE_TYPES.includes(
        file.type as (typeof ALLOWED_SCHOLARSHIP_IMAGE_TYPES)[number],
      )
    ) {
      toast.error("Use JPEG, PNG, or WebP images only");
      return false;
    }
    if (file.size > MAX_SCHOLARSHIP_IMAGE_BYTES) {
      toast.error("Image must be 5 MB or smaller");
      return false;
    }
    return true;
  };

  const uploadFile = async (file: File) => {
    if (!canUpload) {
      toast.error("Set a scholarship title or ID slug before uploading a cover image");
      return;
    }
    if (!validateFile(file)) return;

    setUploading(true);
    try {
      const fileBase64 = await fileToBase64(file);
      const result = await uploadScholarshipCoverAdmin({
        data: {
          ...adminSession,
          scholarshipId: scholarshipId.trim(),
          contentType: file.type as (typeof ALLOWED_SCHOLARSHIP_IMAGE_TYPES)[number],
          fileBase64,
          fileName: file.name,
        },
      });
      onChange(result.publicUrl);
      toast.success("Cover image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async () => {
    if (!coverImageUrl) return;
    const storagePath = storagePathFromScholarshipImageUrl(coverImageUrl);
    if (!storagePath) {
      onChange(undefined);
      return;
    }

    setUploading(true);
    try {
      await removeScholarshipCoverAdmin({
        data: { ...adminSession, storagePath },
      });
      onChange(undefined);
      toast.success("Cover image removed");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Remove failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">Cover image</h2>
        <p className="text-sm text-muted-foreground">
          Shown on scholarship cards and the detail page header. JPEG, PNG, or WebP up to 5 MB.
        </p>
      </div>

      {!canUpload && (
        <p className="text-sm text-amber-600 dark:text-amber-400 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2">
          Enter a title (to generate an ID) before uploading a cover image.
        </p>
      )}

      <div className="space-y-3">
        <Label>Cover image</Label>
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          {coverImageUrl ? (
            <div className="relative w-full sm:w-56 aspect-video rounded-xl overflow-hidden border bg-muted">
              <img src={coverImageUrl} alt="Scholarship cover" className="h-full w-full object-cover" />
            </div>
          ) : (
            <div className="w-full sm:w-56 aspect-video rounded-xl border border-dashed bg-muted/50 grid place-items-center text-muted-foreground text-xs">
              No cover yet
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void uploadFile(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={!canUpload || uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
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
                disabled={uploading}
                onClick={() => void removeImage()}
              >
                <Trash2 className="h-4 w-4 mr-1" /> Remove
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
