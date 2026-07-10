import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import type { Scholarship } from "@/data/extras";
import { slugifyCollegeId } from "@/lib/college-slug";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { upsertScholarshipAdmin, deleteScholarshipAdmin } from "@/fn/scholarships-admin";
import { ScholarshipImageUpload } from "@/components/admin/ScholarshipImageUpload";

const emptyScholarship = (): Scholarship => ({
  id: "",
  title: "",
  provider: "",
  amount: "",
  level: "UG",
  category: "Merit",
  deadline: "",
  eligibility: "",
});

type Props = {
  initial?: Scholarship | null;
  adminSession: { clerkUserId: string; email: string };
  onSaved?: () => void;
  onDeleted?: () => void;
};

export function ScholarshipEditorForm({ initial, adminSession, onSaved, onDeleted }: Props) {
  const isNew = !initial;
  const [scholarship, setScholarship] = useState<Scholarship>(initial ?? emptyScholarship());
  const [saving, setSaving] = useState(false);

  const patch = (partial: Partial<Scholarship>) =>
    setScholarship((s) => ({ ...s, ...partial }));

  const buildPayload = (): Scholarship => {
    const id = scholarship.id.trim() || slugifyCollegeId(scholarship.title);
    return {
      ...scholarship,
      id,
      coverImageUrl: scholarship.coverImageUrl?.trim() || undefined,
    };
  };

  const save = async () => {
    if (!scholarship.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setSaving(true);
    try {
      const payload = buildPayload();
      await upsertScholarshipAdmin({
        data: {
          ...adminSession,
          scholarship: payload,
        },
      });
      toast.success(isNew ? "Scholarship created" : "Scholarship updated");
      onSaved?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!scholarship.id || !confirm(`Delete "${scholarship.title}"?`)) return;
    setSaving(true);
    try {
      await deleteScholarshipAdmin({
        data: { ...adminSession, scholarshipId: scholarship.id },
      });
      toast.success("Scholarship deleted");
      onDeleted?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label>Title</Label>
          <Input
            value={scholarship.title}
            onChange={(e) => {
              const title = e.target.value;
              patch({
                title,
                id: isNew ? slugifyCollegeId(title) : scholarship.id,
              });
            }}
          />
        </div>
        <div className="space-y-2">
          <Label>ID (slug)</Label>
          <Input value={scholarship.id} onChange={(e) => patch({ id: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>Provider</Label>
          <Input
            value={scholarship.provider}
            onChange={(e) => patch({ provider: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>Amount</Label>
          <Input
            value={scholarship.amount}
            onChange={(e) => patch({ amount: e.target.value })}
            placeholder="₹80,000 / year"
          />
        </div>
        <div className="space-y-2">
          <Label>Level</Label>
          <Select
            value={scholarship.level}
            onValueChange={(v) => patch({ level: v as Scholarship["level"] })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="UG">UG</SelectItem>
              <SelectItem value="PG">PG</SelectItem>
              <SelectItem value="Both">Both</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select
            value={scholarship.category}
            onValueChange={(v) => patch({ category: v as Scholarship["category"] })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Merit">Merit</SelectItem>
              <SelectItem value="Need">Need</SelectItem>
              <SelectItem value="Minority">Minority</SelectItem>
              <SelectItem value="Sports">Sports</SelectItem>
              <SelectItem value="Women">Women</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Deadline</Label>
          <Input
            value={scholarship.deadline}
            onChange={(e) => patch({ deadline: e.target.value })}
            placeholder="31 Dec 2025"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Eligibility</Label>
          <Textarea
            rows={4}
            value={scholarship.eligibility}
            onChange={(e) => patch({ eligibility: e.target.value })}
          />
        </div>
      </div>

      <ScholarshipImageUpload
        scholarshipId={scholarship.id.trim() || slugifyCollegeId(scholarship.title)}
        coverImageUrl={scholarship.coverImageUrl}
        adminSession={adminSession}
        onChange={(coverImageUrl) => patch({ coverImageUrl })}
      />

      <div className="flex flex-wrap gap-2 pt-4 border-t">
        <Button type="submit" className="rounded-full" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          {isNew ? "Create scholarship" : "Save changes"}
        </Button>
        {!isNew && (
          <Button
            type="button"
            variant="destructive"
            className="rounded-full"
            disabled={saving}
            onClick={() => void remove()}
          >
            <Trash2 className="h-4 w-4 mr-1" /> Delete
          </Button>
        )}
      </div>
    </form>
  );
}
