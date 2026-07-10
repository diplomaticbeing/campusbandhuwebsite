import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useEffect, useState } from "react";
import {
  Heart,
  GitCompareArrows,
  X,
  Plus,
  Trash2,
  Search,
  MapPin,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { formatINR, type College } from "@/data/colleges";
import { useColleges } from "@/hooks/useColleges";
import { useCompare, pruneCompareIdsToColleges } from "@/hooks/useShortlist";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CompactPagination } from "@/components/CompactPagination";
import { PageRangeLabel } from "@/components/PageRangeLabel";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PICKER_PER_PAGE = 10;

function findCollegeById(colleges: College[], id: string): College | undefined {
  const t = id.trim();
  return (
    colleges.find((c) => c.id === t) ||
    colleges.find((c) => c.id === decodeURIComponent(t)) ||
    colleges.find((c) => c.id.toLowerCase() === t.toLowerCase())
  );
}

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare Colleges — CampusBandhu" },
      { name: "description", content: "Compare up to 3 colleges side-by-side on fees, placements, and courses." },
      { property: "og:title", content: "Compare Colleges — CampusBandhu" },
      { property: "og:description", content: "Smart side-by-side comparison of India's top colleges." },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  const { slots, setSlot, clearSlot, clear } = useCompare();
  const { colleges } = useColleges();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSlot, setPickerSlot] = useState<0 | 1 | 2>(0);
  const [pickerQuery, setPickerQuery] = useState("");
  useEffect(() => {
    if (colleges.length > 0) pruneCompareIdsToColleges(colleges);
  }, [colleges]);

  const selected = useMemo(() => {
    const out: College[] = [];
    for (const id of slots) {
      if (!id) continue;
      const c = findCollegeById(colleges, id);
      if (c) out.push(c);
    }
    return out;
  }, [slots, colleges]);

  const debouncedPickerQuery = useDebouncedValue(pickerQuery, 250);

  const pickerColleges = useMemo(() => {
    const q = debouncedPickerQuery.trim().toLowerCase();
    return colleges.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        c.courses.some((co) => co.toLowerCase().includes(q))
      );
    });
  }, [colleges, debouncedPickerQuery]);

  const {
    page: pickerPage,
    setPage: setPickerPage,
    totalPages: pickerTotalPages,
    paged: pickerPaged,
  } = usePaginatedList(pickerColleges, PICKER_PER_PAGE, [debouncedPickerQuery]);

  const openPicker = (slot: 0 | 1 | 2) => {
    setPickerSlot(slot);
    setPickerQuery("");
    setPickerOpen(true);
  };

  const pickCollege = (college: College) => {
    setSlot(pickerSlot, college.id);
    setPickerOpen(false);
  };

  const slotIndices = [0, 1, 2] as const;

  const rows: { label: string; render: (c: College) => React.ReactNode }[] = [
    { label: "NIRF Rank", render: (c) => <span className="font-bold">#{c.ranking}</span> },
    { label: "Type", render: (c) => c.type },
    { label: "Established", render: (c) => c.established },
    { label: "Rating", render: (c) => `${c.rating} / 5` },
    { label: "Fees / year", render: (c) => formatINR(c.feesPerYear) },
    { label: "Avg Package", render: (c) => `₹${c.placement.avgPackage} LPA` },
    { label: "Highest Package", render: (c) => `₹${c.placement.highestPackage} LPA` },
    { label: "Placement Rate", render: (c) => `${c.placement.placementRate}%` },
    {
      label: "Courses",
      render: (c) => (
        <div className="flex flex-wrap gap-1">
          {c.courses.map((x) => (
            <span key={x} className="text-[11px] px-1.5 py-0.5 rounded bg-secondary">
              {x}
            </span>
          ))}
        </div>
      ),
    },
    { label: "Top Recruiters", render: (c) => c.placement.topRecruiters.slice(0, 3).join(", ") },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <section className="bg-gradient-soft border-b border-border/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold animate-fade-in">
                <GitCompareArrows className="h-3.5 w-3.5 text-primary" /> Side by side
              </div>
              <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight animate-fade-in-up">
                Compare <span className="text-gradient">colleges</span>
              </h1>
              <p className="text-muted-foreground mt-2 max-w-xl">
                Pick up to 3 colleges in the slots below. Tap an empty slot to choose a college from the list — no need to leave this page.
              </p>
            </div>
            {selected.length > 0 && (
              <button
                type="button"
                onClick={clear}
                className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-full bg-secondary hover:bg-secondary/70 transition"
              >
                <Trash2 className="h-4 w-4" /> Clear all
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {slotIndices.map((i) => {
            const id = slots[i];
            const c = id ? findCollegeById(colleges, id) : undefined;
            if (c) {
              return (
                <div
                  key={`slot-${i}-${c.id}`}
                  className="relative rounded-3xl border border-border bg-card p-5 shadow-card animate-scale-in"
                >
                  <button
                    type="button"
                    onClick={() => clearSlot(i)}
                    aria-label="Remove from compare"
                    className="absolute top-3 right-3 h-8 w-8 grid place-items-center rounded-full bg-secondary hover:bg-destructive hover:text-destructive-foreground transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <p className="text-xs font-semibold text-primary">#{c.ranking}</p>
                  <h3 className="font-bold text-lg leading-snug mt-1">{c.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {c.city}, {c.state}
                  </p>
                </div>
              );
            }
            return (
              <button
                key={`empty-${i}`}
                type="button"
                onClick={() => openPicker(i)}
                className="rounded-3xl border-2 border-dashed border-border p-5 grid place-items-center min-h-[140px] hover:border-primary hover:bg-secondary/30 transition group text-left w-full"
              >
                <div className="text-center">
                  <span className="h-12 w-12 mx-auto grid place-items-center rounded-full bg-secondary group-hover:bg-gradient-primary group-hover:text-primary-foreground transition">
                    <Plus className="h-5 w-5" />
                  </span>
                  <p className="mt-2 text-sm font-semibold">Choose college</p>
                  <p className="mt-1 text-xs text-muted-foreground">Slot {i + 1}</p>
                </div>
              </button>
            );
          })}
        </div>

        {selected.length >= 2 ? (
          <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-card animate-fade-in-up">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gradient-soft">
                  <tr>
                    <th className="text-left p-4 font-semibold text-muted-foreground w-40">Attribute</th>
                    {selected.map((c) => (
                      <th key={c.id} className="text-left p-4 font-bold">
                        {c.name.split(",")[0]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, ri) => (
                    <tr key={r.label} className={ri % 2 === 0 ? "bg-background" : "bg-secondary/30"}>
                      <td className="p-4 text-xs uppercase tracking-wide text-muted-foreground font-semibold">
                        {r.label}
                      </td>
                      {selected.map((c) => (
                        <td key={c.id} className="p-4">
                          {r.render(c)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-border p-12 text-center">
            <Heart className="h-10 w-10 mx-auto text-muted-foreground" />
            <h3 className="mt-4 text-xl font-bold">Choose at least 2 colleges to compare</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Tap an empty slot above and pick from the list, or use the compare icon while browsing colleges.
            </p>
            <Link
              to="/colleges"
              search={{ q: "", city: "", course: "", maxFees: 1500000 }}
              className="mt-5 inline-block px-5 py-2.5 rounded-full bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-soft hover:shadow-glow transition"
            >
              Browse Colleges
            </Link>
          </div>
        )}
      </section>

      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="max-w-lg gap-0 p-0 sm:max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
          <DialogHeader className="p-6 pb-4 shrink-0 border-b border-border text-left">
            <DialogTitle>Choose a college</DialogTitle>
            <DialogDescription>
              Select a college for <span className="font-semibold text-foreground">slot {pickerSlot + 1}</span>. Search by name, city, course, or state.
            </DialogDescription>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search colleges…"
                className="pl-9 rounded-xl"
                autoFocus
              />
            </div>
          </DialogHeader>
          <div className="overflow-y-auto flex-1 min-h-0 p-2">
            {colleges.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground text-center">No colleges loaded yet.</p>
            ) : pickerColleges.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground text-center">No matches. Try a different search.</p>
            ) : (
              <>
                <PageRangeLabel
                  className="px-4 py-2 text-xs"
                  page={pickerPage}
                  perPage={PICKER_PER_PAGE}
                  total={pickerColleges.length}
                />
                <ul className="space-y-1">
                  {pickerPaged.map((college) => (
                    <li key={college.id}>
                      <button
                        type="button"
                        onClick={() => pickCollege(college)}
                        className="w-full text-left rounded-2xl px-4 py-3 hover:bg-secondary transition flex flex-col gap-0.5"
                      >
                        <span className="font-semibold text-sm leading-snug">{college.name}</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {college.city}, {college.state} · #{college.ranking} NIRF
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <CompactPagination
                  page={pickerPage}
                  totalPages={pickerTotalPages}
                  onPageChange={setPickerPage}
                />
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
