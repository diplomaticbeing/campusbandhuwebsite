import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { Search, SlidersHorizontal, X, Frown, ArrowUpDown } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CollegeCard } from "@/components/CollegeCard";
import { CompactPagination } from "@/components/CompactPagination";
import { PageRangeLabel } from "@/components/PageRangeLabel";
import { filterOptionsFromColleges, formatINR } from "@/data/colleges";
import { useColleges } from "@/hooks/useColleges";
import { usePaginatedList } from "@/hooks/usePaginatedList";

const COLLEGES_PER_PAGE = 9;

const searchSchema = z.object({
  q: fallback(z.string(), "").default(""),
  city: fallback(z.string(), "").default(""),
  course: fallback(z.string(), "").default(""),
  maxFees: fallback(z.number(), 1500000).default(1500000),
});

export const Route = createFileRoute("/colleges")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: "Explore Colleges — CampusBandhu" },
      {
        name: "description",
        content:
          "Browse top colleges in India. Filter by city, course and fees to find your perfect match.",
      },
      { property: "og:title", content: "Explore Colleges — CampusBandhu" },
      {
        property: "og:description",
        content: "Browse and filter India's top colleges by city, course and fees.",
      },
    ],
  }),
  component: CollegesPage,
});

function CollegesPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const sp = Route.useSearch();
  const [q, setQ] = useState(sp.q);
  const [city, setCity] = useState(sp.city);
  const [course, setCourse] = useState(sp.course);
  const [maxFees, setMaxFees] = useState(sp.maxFees);
  const [type, setType] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState<"rank" | "fees-asc" | "fees-desc" | "rating" | "package">(
    "rank",
  );
  useEffect(() => {
    setQ(sp.q);
    setCity(sp.city);
    setCourse(sp.course);
    setMaxFees(sp.maxFees);
  }, [sp.q, sp.city, sp.course, sp.maxFees]);

  const { colleges, isLoading, error } = useColleges();
  const { allCities, allCourses } = useMemo(() => filterOptionsFromColleges(colleges), [colleges]);

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const list = colleges.filter((c) => {
      if (ql && !`${c.name} ${c.city} ${c.courses.join(" ")}`.toLowerCase().includes(ql))
        return false;
      if (city && c.city !== city) return false;
      if (course && !c.courses.includes(course)) return false;
      if (c.feesPerYear > maxFees) return false;
      if (type && c.type !== type) return false;
      return true;
    });
    const sorted = [...list];
    switch (sort) {
      case "fees-asc":
        sorted.sort((a, b) => a.feesPerYear - b.feesPerYear);
        break;
      case "fees-desc":
        sorted.sort((a, b) => b.feesPerYear - a.feesPerYear);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "package":
        sorted.sort((a, b) => b.placement.avgPackage - a.placement.avgPackage);
        break;
      default:
        sorted.sort((a, b) => a.ranking - b.ranking);
    }
    return sorted;
  }, [colleges, q, city, course, maxFees, type, sort]);

  const { page, setPage, totalPages, paged } = usePaginatedList(filtered, COLLEGES_PER_PAGE, [
    q,
    city,
    course,
    maxFees,
    type,
    sort,
  ]);

  const reset = () => {
    setQ("");
    setCity("");
    setCourse("");
    setMaxFees(1500000);
    setType("");
  };

  /** Nested `/colleges/:collegeId` is rendered here — without `<Outlet />` the detail page never showed. */
  if (/^\/colleges\/[^/]+$/.test(pathname)) {
    return <Outlet />;
  }

  const Filters = (
    <div className="space-y-6">
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Search
        </label>
        <div className="mt-2 flex items-center gap-2 px-3 rounded-xl bg-secondary/60">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="College or course"
            className="w-full py-2.5 bg-transparent outline-none text-sm"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          City
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Chip active={!city} onClick={() => setCity("")}>
            All
          </Chip>
          {allCities.map((c) => (
            <Chip key={c} active={city === c} onClick={() => setCity(c === city ? "" : c)}>
              {c}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Course
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Chip active={!course} onClick={() => setCourse("")}>
            All
          </Chip>
          {allCourses.map((c) => (
            <Chip key={c} active={course === c} onClick={() => setCourse(c === course ? "" : c)}>
              {c}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Type
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {["", "Public", "Private", "Deemed"].map((t) => (
            <Chip key={t || "any"} active={type === t} onClick={() => setType(t)}>
              {t || "Any"}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Max Fees / yr
          </label>
          <span className="text-sm font-bold text-primary">{formatINR(maxFees)}</span>
        </div>
        <input
          type="range"
          min={5000}
          max={1500000}
          step={5000}
          value={maxFees}
          onChange={(e) => setMaxFees(Number(e.target.value))}
          className="w-full mt-3 accent-[var(--primary)]"
        />
      </div>

      <button
        onClick={reset}
        className="w-full py-2.5 rounded-xl bg-secondary text-sm font-semibold hover:bg-secondary/70 transition"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="relative bg-gradient-soft border-b border-border/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight animate-fade-in-up">
            Explore <span className="text-gradient">India's best</span> colleges
          </h1>
          <p
            className="text-muted-foreground mt-2 animate-fade-in-up"
            style={{ animationDelay: "80ms", animationFillMode: "backwards" }}
          >
            {error && !isLoading ? (
              <span className="text-destructive">{error}</span>
            ) : isLoading && colleges.length === 0 ? (
              "Loading directory…"
            ) : (
              <>{filtered.length} colleges match your filters</>
            )}
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-[280px_1fr] gap-8">
        {/* Sidebar */}
        <aside className="hidden lg:block sticky top-24 self-start rounded-3xl bg-card border border-border p-5 shadow-card max-h-[calc(100vh-7rem)] overflow-auto">
          {Filters}
        </aside>

        {/* Mobile button */}
        <div className="lg:hidden">
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-foreground text-background text-sm font-semibold"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>

        {/* Results */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            {isLoading && colleges.length === 0 ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : (
              <PageRangeLabel page={page} perPage={COLLEGES_PER_PAGE} total={filtered.length} />
            )}
            <div className="flex items-center gap-2 text-sm">
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="px-3 py-2 rounded-full bg-secondary border-0 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="rank">NIRF Rank</option>
                <option value="rating">Top Rated</option>
                <option value="fees-asc">Fees: Low to High</option>
                <option value="fees-desc">Fees: High to Low</option>
                <option value="package">Best Placements</option>
              </select>
            </div>
          </div>

          {isLoading && colleges.length === 0 ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="h-[340px] rounded-3xl bg-muted/60 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-12 text-center animate-fade-in">
              <Frown className="h-10 w-10 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-xl font-bold">No colleges found</h3>
              <p className="text-muted-foreground mt-1 text-sm">
                {error ? error : "Try adjusting your filters or check the sheet data."}
              </p>
              <button
                onClick={reset}
                className="mt-4 px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 content-auto">
                {paged.map((c, i) => (
                  <CollegeCard key={c.id} college={c} index={i} />
                ))}
              </div>
              <CompactPagination
                className="mt-10 border-t-0 pt-0"
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          )}
          <div className="mt-10">
            <Link to="/" className="text-sm text-muted-foreground story-link">
              ← Back to home
            </Link>
          </div>
        </div>
      </section>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden animate-fade-in">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-background p-5 overflow-auto animate-slide-in-right">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Filters</h3>
              <button onClick={() => setOpen(false)} className="p-2 rounded-lg hover:bg-secondary">
                <X className="h-4 w-4" />
              </button>
            </div>
            {Filters}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

function Chip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all hover:-translate-y-0.5 ${
        active
          ? "bg-gradient-primary text-primary-foreground shadow-soft"
          : "bg-secondary text-foreground/80 hover:bg-secondary/70"
      }`}
    >
      {children}
    </button>
  );
}
