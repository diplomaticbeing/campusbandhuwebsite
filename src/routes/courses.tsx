import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { streams } from "@/data/extras";

export const Route = createFileRoute("/courses")({
  head: () => ({
    meta: [
      { title: "Courses & Streams — CampusBandhu" },
      { name: "description", content: "Explore study streams from engineering to design and find the path that fits you." },
      { property: "og:title", content: "Courses & Streams — CampusBandhu" },
      { property: "og:description", content: "Discover streams, durations, fees and careers." },
    ],
  }),
  component: CoursesPage,
});

const accents = ["from-primary/20 to-primary-glow/20", "from-coral/25 to-amber/20", "from-mint/30 to-primary/15", "from-amber/30 to-coral/20"];

function CoursesPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  /** Nested `/courses/:streamId` — without `<Outlet />` the stream detail page never shows. */
  if (/^\/courses\/[^/]+$/.test(pathname)) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <section className="bg-gradient-soft border-b border-border/60 relative overflow-hidden">
        <div className="absolute -top-24 -left-12 h-72 w-72 rounded-full bg-primary/10 blur-3xl animate-blob" />
        <div className="absolute -bottom-24 -right-12 h-80 w-80 rounded-full bg-coral/15 blur-3xl animate-blob" style={{ animationDelay: "3s" }} />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold animate-fade-in">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Streams
          </div>
          <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-tight animate-fade-in-up max-w-3xl">
            Find the <span className="text-gradient">stream</span> that lights you up
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl animate-fade-in-up" style={{ animationDelay: "80ms", animationFillMode: "backwards" }}>
            From engineering to design — every path includes typical duration, fees and where graduates land.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {streams.map((s, i) => (
            <Link
              key={s.id}
              to="/courses/$streamId"
              params={{ streamId: s.id }}
              className="group relative block rounded-3xl bg-card border border-border/60 p-6 hover-lift overflow-hidden animate-fade-in-up"
              style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}
            >
              <div className={`absolute -top-16 -right-16 h-48 w-48 rounded-full bg-gradient-to-br ${accents[i % accents.length]} blur-2xl opacity-70 group-hover:opacity-100 transition-opacity animate-blob`} />
              <div className="relative">
                <div className="text-4xl">{s.emoji}</div>
                <h3 className="mt-3 font-bold text-xl group-hover:text-primary transition-colors">{s.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{s.description}</p>
                <div className="mt-5 flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-secondary font-semibold">{s.duration}</span>
                  <span className="font-semibold text-primary inline-flex items-center gap-1">Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
}
