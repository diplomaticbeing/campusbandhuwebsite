import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus, Pencil, Loader2 } from "lucide-react";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { listScholarshipsAdmin } from "@/fn/scholarships-admin";
import { Button } from "@/components/ui/button";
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
import { AdminCsvImportPanel } from "@/components/admin/AdminCsvImportPanel";

const ADMIN_TABLE_PER_PAGE = 20;

export const Route = createFileRoute("/admin/scholarships/")({
  component: AdminScholarshipsPage,
});

function AdminScholarshipsPage() {
  const { clerkUserId, email, isAdmin, isLoaded } = useIsAdmin();
  const session = clerkUserId && email ? { clerkUserId, email } : null;

  const { data: scholarships = [], isLoading, error, refetch } = useQuery({
    queryKey: ["admin-scholarships", clerkUserId],
    queryFn: async () => {
      if (!session) throw new Error("Not signed in");
      return listScholarshipsAdmin({ data: session });
    },
    enabled: Boolean(isLoaded && isAdmin && session),
    retry: 1,
  });

  const { page, setPage, totalPages, paged } = usePaginatedList(
    scholarships,
    ADMIN_TABLE_PER_PAGE,
    [clerkUserId],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Scholarships</h1>
          <p className="text-sm text-muted-foreground">Add, edit, or remove scholarship listings.</p>
        </div>
        <Button className="rounded-full shrink-0" asChild>
          <Link to="/admin/scholarships/$scholarshipId" params={{ scholarshipId: "new" }}>
            <Plus className="h-4 w-4 mr-1" /> Add scholarship
          </Link>
        </Button>
      </div>


      {session && (
        <AdminCsvImportPanel
          kind="scholarships"
          adminSession={session}
          onImported={() => void refetch()}
        />
      )}

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-2">
          <p className="text-sm text-destructive font-medium">Could not load scholarships</p>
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
        <PageRangeLabel page={page} perPage={ADMIN_TABLE_PER_PAGE} total={scholarships.length} />
        <div className="rounded-xl border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Level</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.title}</TableCell>
                  <TableCell>{s.provider}</TableCell>
                  <TableCell>{s.category}</TableCell>
                  <TableCell>{s.level}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" className="rounded-full" asChild>
                      <Link
                        to="/admin/scholarships/$scholarshipId"
                        params={{ scholarshipId: s.id }}
                      >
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
