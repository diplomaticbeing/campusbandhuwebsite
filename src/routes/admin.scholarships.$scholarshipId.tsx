import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ScholarshipEditorForm } from "@/components/admin/ScholarshipEditorForm";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { listScholarshipsAdmin } from "@/fn/scholarships-admin";
export const Route = createFileRoute("/admin/scholarships/$scholarshipId")({
  component: AdminScholarshipEditPage,
});

function AdminScholarshipEditPage() {
  const { scholarshipId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { clerkUserId, email, isAdmin } = useIsAdmin();
  const session = clerkUserId && email ? { clerkUserId, email } : null;
  const isNew = scholarshipId === "new";

  const { data: scholarships = [], isLoading } = useQuery({
    queryKey: ["admin-scholarships", clerkUserId],
    queryFn: () => listScholarshipsAdmin({ data: session! }),
    enabled: Boolean(session && isAdmin && !isNew),
  });

  const scholarship = isNew
    ? null
    : (scholarships.find((s) => s.id === scholarshipId) ?? null);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-scholarships"] });
    void queryClient.invalidateQueries({ queryKey: ["scholarships-supabase"] });
  };

  if (!isNew && isLoading && !scholarship) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-12">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading scholarship…
      </div>
    );
  }

  if (!isNew && !isLoading && !scholarship) {
    return (
      <div className="space-y-4">
        <p className="text-destructive">Scholarship not found.</p>
        <Link to="/admin/scholarships" className="text-sm font-semibold text-primary story-link">
          Back to list
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        to="/admin/scholarships"
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to scholarships
      </Link>
      <h1 className="text-2xl font-extrabold">
        {isNew ? "Add scholarship" : `Edit: ${scholarship?.title}`}
      </h1>
      {session && (
        <ScholarshipEditorForm
          initial={scholarship}
          adminSession={session}
          onSaved={() => {
            invalidate();
            void navigate({ to: "/admin/scholarships" });
          }}
          onDeleted={() => {
            invalidate();
            void navigate({ to: "/admin/scholarships" });
          }}
        />
      )}
    </div>
  );
}
