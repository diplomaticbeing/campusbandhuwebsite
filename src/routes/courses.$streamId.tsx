import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowLeft, Clock, IndianRupee, Briefcase, GraduationCap } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CollegeCard } from "@/components/CollegeCard";
import { streams } from "@/data/extras";
import { useColleges } from "@/hooks/useColleges";
import { CompactPagination } from "@/components/CompactPagination";
import { PageRangeLabel } from "@/components/PageRangeLabel";
import { usePaginatedList } from "@/hooks/usePaginatedList";

const STREAM_COLLEGES_PER_PAGE = 9;

export const Route = createFileRoute("/courses/$streamId")({
  loader: ({ params }) => {
    const stream = streams.find((s) => s.id === params.streamId);
    if (!stream) throw notFound();
    return { stream };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [
      { title: `${loaderData.stream.name} — CampusBandhu` },
      { name: "description", content: loaderData.stream.description },
      { property: "og:title", content: `${loaderData.stream.name} — CampusBandhu` },
      { property: "og:description", content: loaderData.stream.description },
    ] : [],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen grid place-items-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Stream not found</h1>
        <Link to="/courses" className="mt-3 inline-block text-primary story-link">Back to all streams</Link>
      </div>
    </div>
  ),
  component: StreamDetail,
});

function StreamDetail() {
  const { stream } = Route.useLoaderData();
  const { colleges } = useColleges();
  const matched = useMemo(
    () => colleges.filter((c) => c.courses.some((co) => stream.related.includes(co))),
    [colleges, stream.related],
  );
  const { page, setPage, totalPages, paged } = usePaginatedList(matched, STREAM_COLLEGES_PER_PAGE, [
    stream.id,
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <section className="bg-gradient-hero text-primary-foreground relative overflow-hidden">
        <div className="absolute -top-20 -left-10 h-80 w-80 rounded-full bg-white/15 blur-3xl animate-blob" />
        <div className="absolute -bottom-24 -right-10 h-96 w-96 rounded-full bg-white/10 blur-3xl animate-blob" style={{ animationDelay: "3s" }} />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All streams
          </Link>
          <div className="mt-6 flex items-end gap-5 flex-wrap animate-fade-in-up">
            <div className="text-7xl animate-bounce-soft">{stream.emoji}</div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">{stream.name}</h1>
              <p className="mt-3 text-white/90 max-w-2xl">{stream.description}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { icon: Clock, label: "Typical Duration", value: stream.duration },
            { icon: IndianRupee, label: "Average Fees", value: stream.avgFees },
            { icon: GraduationCap, label: "Related Courses", value: stream.related.join(", ") },
          ].map((s, i) => (
            <div key={s.label} className="rounded-2xl border border-border bg-card p-5 hover-lift animate-fade-in-up" style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}>
              <span className="h-10 w-10 grid place-items-center rounded-xl bg-gradient-primary text-primary-foreground"><s.icon className="h-5 w-5" /></span>
              <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">{s.label}</p>
              <p className="text-lg font-bold">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
          <h2 className="flex items-center gap-2 font-bold text-lg mb-5">
            <Briefcase className="h-5 w-5 text-primary" /> Career paths
          </h2>
          <div className="flex flex-wrap gap-2">
            {stream.careers.map((c: string, i: number) => (
              <span key={c} className="px-3.5 py-1.5 rounded-full bg-gradient-soft border border-border text-sm font-semibold animate-fade-in-up" style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}>
                {c}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <h2 className="text-2xl font-bold">Top colleges for {stream.name}</h2>
            {stream.related[0] && (
              <Link
                to="/colleges"
                search={{ q: "", city: "", course: stream.related[0], maxFees: 1500000 }}
                className="text-sm font-semibold text-primary story-link"
              >
                View all matching colleges →
              </Link>
            )}
          </div>
          {matched.length > 0 ? (
            <>
              <PageRangeLabel page={page} perPage={STREAM_COLLEGES_PER_PAGE} total={matched.length} />
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {paged.map((c, i) => (
                  <CollegeCard key={c.id} college={c} index={i} />
                ))}
              </div>
              <CompactPagination
                className="border-t-0 pt-2"
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          ) : (
            <p className="text-muted-foreground">
              No colleges matched yet.{" "}
              {stream.related[0] && (
                <Link
                  to="/colleges"
                  search={{ q: "", city: "", course: stream.related[0], maxFees: 1500000 }}
                  className="text-primary story-link"
                >
                  Browse colleges offering {stream.related[0]}
                </Link>
              )}
            </p>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
