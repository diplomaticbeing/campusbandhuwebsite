import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { listLeadsAdmin, updateLeadStatusAdmin, deleteLeadAdmin } from "@/fn/leads";
import type { LeadStatus, StudentLeadRow } from "@/lib/leads";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CompactPagination } from "@/components/CompactPagination";
import { PageRangeLabel } from "@/components/PageRangeLabel";
import { usePaginatedList } from "@/hooks/usePaginatedList";

const ADMIN_TABLE_PER_PAGE = 20;

export const Route = createFileRoute("/admin/leads")({
  component: AdminLeadsPage,
});

function exportLeadsCsv(leads: StudentLeadRow[]) {
  const headers = [
    "id",
    "created_at",
    "status",
    "full_name",
    "email",
    "phone",
    "stream",
    "course_interest",
    "study_level",
    "preferred_cities",
    "max_fees_per_year",
    "college_type",
    "timeline",
    "match_score",
    "matched_college_ids",
    "notes",
  ];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const rows = leads.map((l) =>
    [
      l.id,
      l.created_at,
      l.status,
      l.full_name,
      l.email,
      l.phone ?? "",
      l.stream ?? "",
      l.course_interest ?? "",
      l.study_level ?? "",
      (l.preferred_cities ?? []).join("; "),
      String(l.max_fees_per_year ?? ""),
      l.college_type ?? "",
      l.timeline ?? "",
      String(l.match_score),
      (l.matched_college_ids ?? []).join("; "),
      l.notes ?? "",
    ]
      .map((c) => escape(String(c)))
      .join(","),
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `campusbandhu-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function AdminLeadsPage() {
  const { clerkUserId, email, isAdmin } = useIsAdmin();
  const session = clerkUserId && email ? { clerkUserId, email } : null;
  const queryClient = useQueryClient();

  const { data: leads = [], isLoading, error } = useQuery({
    queryKey: ["admin-leads", clerkUserId],
    queryFn: () => listLeadsAdmin({ data: session! }),
    enabled: Boolean(session && isAdmin),
  });

  const { page, setPage, totalPages, paged } = usePaginatedList(leads, ADMIN_TABLE_PER_PAGE, [
    clerkUserId,
  ]);

  const setStatus = async (leadId: string, status: LeadStatus) => {
    if (!session) return;
    try {
      await updateLeadStatusAdmin({ data: { ...session, leadId, status } });
      void queryClient.invalidateQueries({ queryKey: ["admin-leads"] });
      toast.success("Status updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  };

  const remove = async (leadId: string) => {
    if (!session || !confirm("Delete this lead?")) return;
    try {
      await deleteLeadAdmin({ data: { ...session, leadId } });
      void queryClient.invalidateQueries({ queryKey: ["admin-leads"] });
      toast.success("Lead deleted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Student leads</h1>
          <p className="text-sm text-muted-foreground">
            Callback requests, contact messages, welcome form, and lead-capture — export for CRM or outreach.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          disabled={leads.length === 0}
          onClick={() => exportLeadsCsv(leads)}
        >
          <Download className="h-4 w-4 mr-1" /> Export CSV
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground py-12">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading leads…
        </div>
      ) : error ? (
        <p className="text-sm text-destructive">{String(error)}</p>
      ) : leads.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8">No leads yet. Share the lead capture form.</p>
      ) : (
        <>
        <PageRangeLabel page={page} perPage={ADMIN_TABLE_PER_PAGE} total={leads.length} />
        <div className="rounded-xl border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Interest</TableHead>
                <TableHead>Match</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[48px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell className="text-xs whitespace-nowrap">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-xs capitalize">
                    {lead.source === "college_callback"
                      ? "Callback"
                      : lead.source === "contact"
                        ? "Contact"
                        : lead.source === "first_visit"
                          ? "Welcome"
                          : lead.source === "lead_capture"
                            ? "Lead form"
                            : lead.source}
                  </TableCell>
                  <TableCell className="font-medium">{lead.full_name}</TableCell>
                  <TableCell className="text-xs">
                    <div>{lead.email}</div>
                    {lead.phone && <div className="text-muted-foreground">{lead.phone}</div>}
                  </TableCell>
                  <TableCell className="text-xs max-w-[140px]">
                    <div>{lead.college_name ?? lead.stream}</div>
                    <div className="text-muted-foreground">{lead.course_interest}</div>
                    <div className="text-muted-foreground">
                      {[lead.city, lead.state].filter(Boolean).join(", ") ||
                        (lead.preferred_cities ?? []).slice(0, 2).join(", ")}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">
                    Score {lead.match_score}
                    <div className="text-muted-foreground">
                      {(lead.matched_college_ids ?? []).length} colleges
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={lead.status}
                      onValueChange={(v) => void setStatus(lead.id, v as LeadStatus)}
                    >
                      <SelectTrigger className="h-8 w-[120px] text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="qualified">Qualified</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => void remove(lead.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <CompactPagination
          className="border-t-0 pt-2"
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
        </>
      )}
    </div>
  );
}
