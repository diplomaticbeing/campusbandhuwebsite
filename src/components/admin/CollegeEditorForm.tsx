import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import type { College } from "@/data/colleges";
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
import { upsertCollegeAdmin, deleteCollegeAdmin } from "@/fn/colleges-admin";
import { CollegeImageUpload } from "@/components/admin/CollegeImageUpload";

const emptyCollege = (): College => ({
  id: "",
  name: "",
  city: "",
  state: "",
  type: "Private",
  rating: 4,
  ranking: 50,
  established: 2000,
  feesPerYear: 200000,
  courses: ["B.Tech"],
  tags: [],
  about: "",
  placement: {
    avgPackage: 8,
    highestPackage: 20,
    placementRate: 85,
    topRecruiters: [],
  },
  contact: { address: "", phone: "", email: "", website: "" },
  accent: "primary",
});

type Props = {
  initial?: College | null;
  adminSession: { clerkUserId: string; email: string };
  onSaved?: () => void;
  onDeleted?: () => void;
};

export function CollegeEditorForm({ initial, adminSession, onSaved, onDeleted }: Props) {
  const isNew = !initial;
  const [college, setCollege] = useState<College>(initial ?? emptyCollege());
  const [coursesText, setCoursesText] = useState((initial?.courses ?? ["B.Tech"]).join(", "));
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "));
  const [recruitersText, setRecruitersText] = useState(
    (initial?.placement.topRecruiters ?? []).join(", "),
  );
  const [saving, setSaving] = useState(false);

  const patch = (partial: Partial<College>) => setCollege((c) => ({ ...c, ...partial }));

  const buildPayload = (): College => {
    const id = college.id.trim() || slugifyCollegeId(college.name);
    return {
      ...college,
      id,
      coverImageUrl: college.coverImageUrl?.trim() || undefined,
      galleryImageUrls:
        college.galleryImageUrls && college.galleryImageUrls.length > 0
          ? college.galleryImageUrls
          : undefined,
      courses: coursesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      tags: tagsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      placement: {
        ...college.placement,
        topRecruiters: recruitersText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
    };
  };

  const save = async () => {
    if (!college.name.trim()) {
      toast.error("College name is required");
      return;
    }
    setSaving(true);
    try {
      const payload = buildPayload();
      await upsertCollegeAdmin({
        data: {
          ...adminSession,
          college: payload,
        },
      });
      toast.success(isNew ? "College created" : "College updated");
      onSaved?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!college.id || !confirm(`Delete "${college.name}"?`)) return;
    setSaving(true);
    try {
      await deleteCollegeAdmin({
        data: { ...adminSession, collegeId: college.id },
      });
      toast.success("College deleted");
      onDeleted?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <section className="space-y-4">
        <h2 className="text-lg font-bold">Basics</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label>Name</Label>
            <Input
              value={college.name}
              onChange={(e) => {
                const name = e.target.value;
                patch({
                  name,
                  id: isNew ? slugifyCollegeId(name) : college.id,
                });
              }}
            />
          </div>
          <div className="space-y-2">
            <Label>ID (slug)</Label>
            <Input value={college.id} onChange={(e) => patch({ id: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select
              value={college.type}
              onValueChange={(v) => patch({ type: v as College["type"] })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Public">Public</SelectItem>
                <SelectItem value="Private">Private</SelectItem>
                <SelectItem value="Deemed">Deemed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>City</Label>
            <Input value={college.city} onChange={(e) => patch({ city: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>State</Label>
            <Input value={college.state} onChange={(e) => patch({ state: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Rating (0–5)</Label>
            <Input
              type="number"
              step="0.1"
              value={college.rating}
              onChange={(e) => patch({ rating: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label>Ranking</Label>
            <Input
              type="number"
              value={college.ranking}
              onChange={(e) => patch({ ranking: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label>Established</Label>
            <Input
              type="number"
              value={college.established}
              onChange={(e) => patch({ established: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label>Fees / year (₹)</Label>
            <Input
              type="number"
              value={college.feesPerYear}
              onChange={(e) => patch({ feesPerYear: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label>Accent</Label>
            <Select
              value={college.accent}
              onValueChange={(v) => patch({ accent: v as College["accent"] })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="primary">Primary</SelectItem>
                <SelectItem value="coral">Coral</SelectItem>
                <SelectItem value="mint">Mint</SelectItem>
                <SelectItem value="amber">Amber</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Courses (comma-separated)</Label>
            <Input value={coursesText} onChange={(e) => setCoursesText(e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Tags (comma-separated)</Label>
            <Input value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>About</Label>
            <Textarea
              rows={4}
              value={college.about}
              onChange={(e) => patch({ about: e.target.value })}
            />
          </div>
        </div>
      </section>

      <CollegeImageUpload
        collegeId={college.id.trim() || slugifyCollegeId(college.name)}
        coverImageUrl={college.coverImageUrl}
        galleryImageUrls={college.galleryImageUrls ?? []}
        adminSession={adminSession}
        onChange={(images) =>
          patch({
            coverImageUrl: images.coverImageUrl,
            galleryImageUrls: images.galleryImageUrls,
          })
        }
      />

      <section className="space-y-4">
        <h2 className="text-lg font-bold">Placement</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Avg package (LPA)</Label>
            <Input
              type="number"
              step="0.1"
              value={college.placement.avgPackage}
              onChange={(e) =>
                patch({
                  placement: { ...college.placement, avgPackage: Number(e.target.value) },
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Highest package (LPA)</Label>
            <Input
              type="number"
              step="0.1"
              value={college.placement.highestPackage}
              onChange={(e) =>
                patch({
                  placement: { ...college.placement, highestPackage: Number(e.target.value) },
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Placement rate (%)</Label>
            <Input
              type="number"
              value={college.placement.placementRate}
              onChange={(e) =>
                patch({
                  placement: { ...college.placement, placementRate: Number(e.target.value) },
                })
              }
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Top recruiters (comma-separated)</Label>
            <Input value={recruitersText} onChange={(e) => setRecruitersText(e.target.value)} />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold">Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label>Address</Label>
            <Input
              value={college.contact.address}
              onChange={(e) =>
                patch({ contact: { ...college.contact, address: e.target.value } })
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input
              value={college.contact.phone}
              onChange={(e) => patch({ contact: { ...college.contact, phone: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              value={college.contact.email}
              onChange={(e) => patch({ contact: { ...college.contact, email: e.target.value } })}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Website</Label>
            <Input
              value={college.contact.website}
              onChange={(e) =>
                patch({ contact: { ...college.contact, website: e.target.value } })
              }
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2 pt-4 border-t">
        <Button type="submit" className="rounded-full" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          {isNew ? "Create college" : "Save changes"}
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
