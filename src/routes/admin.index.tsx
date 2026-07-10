import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap, Users, Plus, ArrowRight } from "lucide-react";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { listLeadsAdmin } from "@/fn/leads";
import { listCollegesAdmin } from "@/fn/colleges-admin";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { clerkUserId, email, isAdmin } = useIsAdmin();
  const session = clerkUserId && email ? { clerkUserId, email } : null;

  const { data: leads = [] } = useQuery({
    queryKey: ["admin-leads", clerkUserId],
    queryFn: () => listLeadsAdmin({ data: session! }),
    enabled: Boolean(session && isAdmin),
  });

  const { data: colleges = [] } = useQuery({
    queryKey: ["admin-colleges", clerkUserId],
    queryFn: () => listCollegesAdmin({ data: session! }),
    enabled: Boolean(session && isAdmin),
  });

  const newLeads = leads.filter((l) => l.status === "new").length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage colleges and review student leads.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Link
          to="/admin/leads"
          className="rounded-2xl border border-border/60 bg-card p-6 hover-lift block"
        >
          <Users className="h-8 w-8 text-primary mb-3" />
          <p className="text-3xl font-bold">{leads.length}</p>
          <p className="text-sm text-muted-foreground">Total leads</p>
          <p className="text-xs text-coral font-semibold mt-2">{newLeads} new</p>
        </Link>
        <Link
          to="/admin/colleges"
          className="rounded-2xl border border-border/60 bg-card p-6 hover-lift block"
        >
          <GraduationCap className="h-8 w-8 text-primary mb-3" />
          <p className="text-3xl font-bold">{colleges.length}</p>
          <p className="text-sm text-muted-foreground">Colleges in directory</p>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button className="rounded-full" asChild>
          <Link to="/admin/colleges/$collegeId" params={{ collegeId: "new" }}>
            <Plus className="h-4 w-4 mr-1" /> Add college
          </Link>
        </Button>
        <Button variant="outline" className="rounded-full" asChild>
          <Link to="/admin/leads">
            View leads <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
        <Button variant="outline" className="rounded-full" asChild>
          <Link to="/lead-capture">Open lead form</Link>
        </Button>
      </div>
    </div>
  );
}
