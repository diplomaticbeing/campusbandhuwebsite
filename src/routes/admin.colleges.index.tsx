import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus, Pencil, Loader2 } from "lucide-react";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { listCollegesAdmin } from "@/fn/colleges-admin";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatINR } from "@/data/colleges";
import { CompactPagination } from "@/components/CompactPagination";
import { PageRangeLabel } from "@/components/PageRangeLabel";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { AdminCsvImportPanel } from "@/components/admin/AdminCsvImportPanel";

const ADMIN_TABLE_PER_PAGE = 20;

export const Route = createFileRoute("/admin/colleges/")({
  component: AdminCollegesPage,
});

function AdminCollegesPage() {
  const { clerkUserId, email, isAdmin, isLoaded } = useIsAdmin();
  const session = clerkUserId && email ? { clerkUserId, email } : null;

  const { data: colleges = [], isLoading, error, refetch } = useQuery({
    queryKey: ["admin-colleges", clerkUserId],
    queryFn: async () => {
      if (!session) throw new Error("Not signed in");
      return listCollegesAdmin({ data: session });
    },
    enabled: Boolean(isLoaded && isAdmin && session),
    retry: 1,
  });

  const { page, setPage, totalPages, paged } = usePaginatedList(
    colleges,
    ADMIN_TABLE_PER_PAGE,
    [clerkUserId],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Colleges</h1>
          <p className="text-sm text-muted-foreground">Add, edit, or remove directory entries.</p>
        </div>
        <Button className="rounded-full shrink-0" asChild>
          <Link to="/admin/colleges/$collegeId" params={{ collegeId: "new" }}>
            <Plus className="h-4 w-4 mr-1" /> Add college
          </Link>
        </Button>
      </div>


      {session && (
        <AdminCsvImportPanel
          kind="colleges"
          adminSession={session}
          onImported={() => void refetch()}
        />
      )}

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-2">
          <p className="text-sm text-destructive font-medium">Could not load colleges</p>
          <p className="text-xs text-muted-foreground">
            {error instanceof Error ? error.message : String(error)}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      ) : isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground py-12">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading…
        </div>
      ) : (
        <>
        <PageRangeLabel page={page} perPage={ADMIN_TABLE_PER_PAGE} total={colleges.length} />
        <div className="rounded-xl border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Fees</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>
                    {c.city}, {c.state}
                  </TableCell>
                  <TableCell>{c.type}</TableCell>
                  <TableCell>{formatINR(c.feesPerYear)}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" className="rounded-full" asChild>
                      <Link to="/admin/colleges/$collegeId" params={{ collegeId: c.id }}>
                        <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                      </Link>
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
