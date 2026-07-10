import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Award, Calendar, Frown, Search } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CompactPagination } from "@/components/CompactPagination";
import { PageRangeLabel } from "@/components/PageRangeLabel";
import { useScholarships } from "@/hooks/useScholarships";
import { usePaginatedList } from "@/hooks/usePaginatedList";

const SCHOLARSHIPS_PER_PAGE = 12;

export const Route = createFileRoute("/scholarships")({
  head: () => ({
    meta: [
      { title: "Scholarships — CampusBandhu" },
      {
        name: "description",
        content: "Discover scholarships across merit, need, sports, women and minority categories.",
      },
      { property: "og:title", content: "Scholarships — CampusBandhu" },
      { property: "og:description", content: "Find scholarships that fit your profile and stage." },
    ],
  }),
  component: ScholarshipsPage,
});

const cats = ["All", "Merit", "Need", "Minority", "Sports", "Women"] as const;
const levels = ["All", "UG", "PG", "Both"] as const;
const accentByCat: Record<string, string> = {
  Merit: "bg-primary/15 text-primary",
  Need: "bg-mint/30 text-mint-foreground",
  Minority: "bg-amber/25 text-amber-foreground",
  Sports: "bg-coral/20 text-coral-foreground",
  Women: "bg-accent text-accent-foreground",
};

function ScholarshipsPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<(typeof cats)[number]>("All");
  const [lvl, setLvl] = useState<(typeof levels)[number]>("All");
  const { scholarships, isLoading, error } = useScholarships();

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return scholarships.filter((s) => {
      if (ql && !`${s.title} ${s.provider}`.toLowerCase().includes(ql)) return false;
      if (cat !== "All" && s.category !== cat) return false;
      if (lvl !== "All" && s.level !== lvl) return false;
      return true;
    });
  }, [scholarships, q, cat, lvl]);

  const { page, setPage, totalPages, paged } = usePaginatedList(filtered, SCHOLARSHIPS_PER_PAGE, [
    q,
    cat,
    lvl,
  ]);

  const showSkeleton = isLoading && scholarships.length === 0;

  /** Nested `/scholarships/:scholarshipId` — without `<Outlet />` the detail page never shows. */
  if (/^\/scholarships\/[^/]+$/.test(pathname)) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <section className="bg-gradient-soft border-b border-border/60 relative overflow-hidden">
        <div className="absolute -top-20 -right-12 h-72 w-72 rounded-full bg-amber/20 blur-3xl animate-blob" />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold animate-fade-in">
            <Award className="h-3.5 w-3.5 text-primary" /> Funding
          </div>
          <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-tight animate-fade-in-up max-w-3xl">
            Scholarships that <span className="text-gradient">change everything</span>
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl">
            Curated awards across merit, need-based, women, sports and minority categories — from our Supabase directory.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 flex-1">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-card flex flex-wrap gap-4 items-center animate-scale-in">
          <div className="flex-1 min-w-[200px] flex items-center gap-2 px-3 rounded-xl bg-secondary/60">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search scholarships"
              className="w-full py-2.5 bg-transparent outline-none text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${cat === c ? "bg-gradient-primary text-primary-foreground shadow-soft" : "bg-secondary hover:bg-secondary/70"}`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {levels.map((l) => (
              <button
                key={l}
                onClick={() => setLvl(l)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${lvl === l ? "bg-foreground text-background" : "bg-secondary hover:bg-secondary/70"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {showSkeleton ? (
          <p className="text-sm text-muted-foreground">Loading scholarships from Supabase…</p>
        ) : error && scholarships.length === 0 ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <PageRangeLabel page={page} perPage={SCHOLARSHIPS_PER_PAGE} total={filtered.length} />
        )}

        {showSkeleton ? (
          <div className="grid md:grid-cols-2 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-44 rounded-3xl bg-muted/60 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border p-12 text-center animate-fade-in">
            <Frown className="h-10 w-10 mx-auto text-muted-foreground" />
            <h3 className="mt-4 text-xl font-bold">No scholarships found</h3>
            <p className="text-muted-foreground mt-1 text-sm max-w-md mx-auto">
              {scholarships.length === 0
                ? (error ?? "No scholarships in Supabase yet. Run supabase/seed_directory_data.sql in the SQL Editor.")
                : "Try adjusting your search or category filters."}
            </p>
          </div>
        ) : (
          <>
          <div className="grid md:grid-cols-2 gap-5">
            {paged.map((s, i) => (
              <Link
                key={s.id}
                to="/scholarships/$scholarshipId"
                params={{ scholarshipId: s.id }}
                className="block rounded-3xl border border-border bg-card overflow-hidden hover-lift animate-fade-in-up"
                style={{ animationDelay: `${i * 50}ms`, animationFillMode: "backwards" }}
              >
                {s.coverImageUrl ? (
                  <div className="aspect-[2.2/1] w-full overflow-hidden bg-muted">
                    <img
                      src={s.coverImageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
                <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${accentByCat[s.category] ?? "bg-secondary"}`}
                      >
                        {s.category}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary font-semibold">
                        {s.level}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-bold text-lg leading-snug break-words">{s.title}</h3>
                    {s.provider && <p className="text-xs text-muted-foreground">by {s.provider}</p>}
                  </div>
                  {s.amount && (
                    <div className="text-right shrink-0">
                      <p className="text-xs text-muted-foreground">Award</p>
                      <p className="font-extrabold text-gradient">{s.amount}</p>
                    </div>
                  )}
                </div>
                {s.eligibility && <p className="text-sm text-muted-foreground mt-3">{s.eligibility}</p>}
                <div className="mt-4 flex items-center justify-between pt-4 border-t border-border/60">
                  <span className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> Deadline:{" "}
                    <strong className="text-foreground">{s.deadline || "—"}</strong>
                  </span>
                  <span className="text-sm font-semibold text-primary story-link">Learn more →</span>
                </div>
                </div>
              </Link>
            ))}
          </div>
          <CompactPagination
            className="border-t-0 pt-2"
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
          </>
        )}
      </section>
      <Footer />
    </div>
  );
}
