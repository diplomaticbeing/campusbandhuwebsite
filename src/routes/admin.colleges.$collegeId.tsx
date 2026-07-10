import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { CollegeEditorForm } from "@/components/admin/CollegeEditorForm";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { listCollegesAdmin } from "@/fn/colleges-admin";
import type { College } from "@/data/colleges";

export const Route = createFileRoute("/admin/colleges/$collegeId")({
  component: AdminCollegeEditPage,
});

function AdminCollegeEditPage() {
  const { collegeId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { clerkUserId, email, isAdmin } = useIsAdmin();
  const session = clerkUserId && email ? { clerkUserId, email } : null;
  const isNew = collegeId === "new";

  const cached = queryClient.getQueryData<College>(["admin-college", collegeId]);

  const { data: colleges = [], isLoading } = useQuery({
    queryKey: ["admin-colleges", clerkUserId],
    queryFn: () => listCollegesAdmin({ data: session! }),
    enabled: Boolean(session && isAdmin && !isNew && !cached),
  });

  const college = isNew ? null : cached ?? colleges.find((c) => c.id === collegeId) ?? null;

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-colleges"] });
    void queryClient.invalidateQueries({ queryKey: ["colleges-supabase"] });
  };

  if (!isNew && isLoading && !college) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-12">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading college…
      </div>
    );
  }

  if (!isNew && !isLoading && !college) {
    return (
      <div className="space-y-4">
        <p className="text-destructive">College not found.</p>
        <Link to="/admin/colleges" className="text-sm font-semibold text-primary story-link">
          Back to list
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        to="/admin/colleges"
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to colleges
      </Link>
      <h1 className="text-2xl font-extrabold">{isNew ? "Add college" : `Edit: ${college?.name}`}</h1>
      {session && (
        <CollegeEditorForm
          initial={college}
          adminSession={session}
          onSaved={() => {
            invalidate();
            void navigate({ to: "/admin/colleges" });
          }}
          onDeleted={() => {
            invalidate();
            void navigate({ to: "/admin/colleges" });
          }}
        />
      )}
    </div>
  );
}
