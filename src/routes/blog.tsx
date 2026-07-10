import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, Clock, ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CompactPagination } from "@/components/CompactPagination";
import { PageRangeLabel } from "@/components/PageRangeLabel";
import { posts } from "@/data/extras";
import { usePaginatedList } from "@/hooks/usePaginatedList";

const BLOG_PER_PAGE = 9;

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog & Resources — CampusBandhu" },
      { name: "description", content: "Honest guides on admissions, careers, exams and student life." },
      { property: "og:title", content: "Blog & Resources — CampusBandhu" },
      { property: "og:description", content: "Real talk on choosing colleges, prepping for exams, and thriving on campus." },
    ],
  }),
  component: BlogPage,
});

const cats = ["All", "Admissions", "Career", "Exams", "Life"] as const;

function BlogPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [cat, setCat] = useState<(typeof cats)[number]>("All");
  const filtered = useMemo(
    () => (cat === "All" ? posts : posts.filter((p) => p.category === cat)),
    [cat],
  );
  const featured = filtered[0] ?? posts[0];
  const gridPosts = filtered.length > 0 ? filtered.slice(1) : [];
  const { page, setPage, totalPages, paged } = usePaginatedList(gridPosts, BLOG_PER_PAGE, [cat]);

  /** Nested `/blog/:slug` — without `<Outlet />` the post page never shows. */
  if (/^\/blog\/[^/]+$/.test(pathname)) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <section className="bg-gradient-soft border-b border-border/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold animate-fade-in">
            <BookOpen className="h-3.5 w-3.5 text-primary" /> Resources
          </div>
          <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-tight animate-fade-in-up max-w-3xl">
            Real-talk <span className="text-gradient">guides</span> for every student
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl">Honest writing on admissions, careers, exam prep and campus life — no fluff.</p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Featured */}
        <Link to="/blog/$slug" params={{ slug: featured.slug }} className="group block rounded-3xl overflow-hidden border border-border bg-gradient-card shadow-card hover-lift animate-scale-in">
          <div className="grid md:grid-cols-[1fr_1.2fr] gap-0">
            <div className="bg-gradient-hero text-primary-foreground p-10 grid place-items-center text-7xl sm:text-9xl">
              {featured.emoji}
            </div>
            <div className="p-8">
              <span className="text-xs px-2 py-1 rounded-full bg-secondary font-semibold">Featured · {featured.category}</span>
              <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight group-hover:text-primary transition-colors">{featured.title}</h2>
              <p className="mt-3 text-muted-foreground">{featured.excerpt}</p>
              <div className="mt-5 flex items-center gap-4 text-xs text-muted-foreground">
                <span>{featured.author}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {featured.readTime}</span>
              </div>
            </div>
          </div>
        </Link>

        <div className="flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${cat === c ? "bg-gradient-primary text-primary-foreground shadow-soft" : "bg-secondary hover:bg-secondary/70"}`}>{c}</button>
          ))}
        </div>

        {gridPosts.length > 0 && (
          <PageRangeLabel page={page} perPage={BLOG_PER_PAGE} total={gridPosts.length} />
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {paged.map((p, i) => (
            <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="group rounded-3xl border border-border bg-card overflow-hidden hover-lift animate-fade-in-up" style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}>
              <div className="bg-gradient-soft h-32 grid place-items-center text-5xl">{p.emoji}</div>
              <div className="p-5">
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary font-semibold">{p.category}</span>
                <h3 className="mt-2 font-bold text-lg leading-snug group-hover:text-primary transition-colors">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{p.excerpt}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {p.readTime}</span>
                  <span className="text-primary font-semibold inline-flex items-center gap-1">Read <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <CompactPagination
          className="border-t-0 pt-0"
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </section>
      <Footer />
    </div>
  );
}
