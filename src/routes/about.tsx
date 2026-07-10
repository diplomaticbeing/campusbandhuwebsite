import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Heart, Target, Zap, Users, GraduationCap } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — CampusBandhu" },
      { name: "description", content: "We're on a mission to make college discovery delightful, transparent and stress-free for every student in India." },
      { property: "og:title", content: "About — CampusBandhu" },
      { property: "og:description", content: "Our mission, story and team behind CampusBandhu." },
    ],
  }),
  component: AboutPage,
});

const values = [
  { icon: Heart, t: "Student-first", d: "Every decision starts with what truly helps students choose better." },
  { icon: Sparkles, t: "Delightful UX", d: "Snappy, friendly, and beautiful — discovering should feel exciting." },
  { icon: Target, t: "Honest data", d: "Verified rankings, fees and placements — no hidden surprises." },
  { icon: Zap, t: "Lightning fast", d: "Built for speed so you spend less time searching, more deciding." },
];

function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="relative overflow-hidden bg-gradient-soft">
        <div className="absolute -top-20 -left-20 h-80 w-80 rounded-full bg-primary/20 blur-3xl animate-blob" />
        <div className="absolute -bottom-20 -right-10 h-80 w-80 rounded-full bg-coral/25 blur-3xl animate-blob" style={{ animationDelay: "3s" }} />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/80 backdrop-blur border border-border text-xs font-semibold text-primary animate-fade-in">
            <Sparkles className="h-3.5 w-3.5" /> Our story
          </span>
          <h1 className="mt-5 text-4xl sm:text-6xl font-extrabold tracking-tight animate-fade-in-up">
            Built for students,<br />
            <span className="text-gradient">by people who get it.</span>
          </h1>
          <p className="mt-5 max-w-2xl mx-auto text-lg text-muted-foreground animate-fade-in-up" style={{ animationDelay: "100ms", animationFillMode: "backwards" }}>
            We started CampusBandhu after spending months helping our siblings navigate college admissions.
            The information was scattered, ugly and confusing. So we built the tool we wished existed.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div className="animate-fade-in-up">
            <h2 className="text-3xl font-extrabold tracking-tight">
              Our <span className="text-gradient">mission</span>
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              To put the right college within reach of every Indian student — no matter where they're from
              or what they can afford. We obsess over clarity, speed and trust because choosing a college is
              one of the biggest decisions you'll make.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-4">
              {[{ n: "850K+", l: "Students" }, { n: "12.5K", l: "Colleges" }, { n: "320+", l: "Cities" }].map((s, i) => (
                <div
                  key={s.l}
                  className="rounded-2xl bg-card border border-border p-4 text-center hover-lift animate-scale-in"
                  style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
                >
                  <p className="text-2xl font-extrabold text-gradient">{s.n}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              {[GraduationCap, Users, Target, Heart].map((Icon, i) => (
                <div
                  key={i}
                  className={`rounded-3xl p-6 bg-card border border-border shadow-card animate-fade-in-up ${i % 2 === 0 ? "translate-y-4" : ""}`}
                  style={{ animationDelay: `${i * 100}ms`, animationFillMode: "backwards" }}
                >
                  <span className="h-12 w-12 grid place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-soft animate-float" style={{ animationDelay: `${i * 0.4}s` }}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <p className="mt-4 font-bold">
                    {["Quality", "Community", "Clarity", "Care"][i]}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {["Curated data you can trust.", "850k+ students helped.", "Honest, jargon-free.", "We respond fast."][i]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-extrabold tracking-tight">What we believe</h2>
          <p className="text-muted-foreground mt-2">The values that guide every pixel and decision.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
          {values.map((v, i) => (
            <div
              key={v.t}
              className="rounded-3xl bg-card border border-border p-6 hover-lift animate-fade-in-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
            >
              <span className="h-12 w-12 grid place-items-center rounded-2xl bg-gradient-primary text-primary-foreground">
                <v.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold">{v.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{v.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="rounded-[2.5rem] bg-gradient-hero text-primary-foreground p-10 md:p-14 shadow-glow text-center relative overflow-hidden">
          <div className="absolute -top-20 -left-10 h-72 w-72 rounded-full bg-white/15 blur-3xl animate-blob" />
          <h3 className="relative text-3xl md:text-4xl font-extrabold">Ready to start your journey?</h3>
          <Link
            to="/colleges"
            search={{ q: "", city: "", course: "", maxFees: 1500000 }}
            className="relative mt-6 inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-background text-foreground font-bold hover:scale-105 transition-transform"
          >
            Explore Colleges
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
