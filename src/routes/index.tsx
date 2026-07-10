import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Search,
  Sparkles,
  ArrowRight,
  Award,
  Users,
  BookOpen,
  Globe,
  Star,
  MapPin,
  GraduationCap,
  Building2,
  TrendingUp,
  Heart,
  Quote,
  ShieldCheck,
  Zap,
  Compass,
  PlayCircle,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CollegeCard } from "@/components/CollegeCard";
import { filterOptionsFromColleges } from "@/data/colleges";
import { useColleges } from "@/hooks/useColleges";
import {
  BlobVector,
  WaveDivider,
  DotGrid,
  Squiggle,
  Sparkle,
  StarDoodle,
  CircleStroke,
  ArrowDoodle,
} from "@/components/Vectors";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CampusBandhu — Find Your Perfect College" },
      {
        name: "description",
        content:
          "Discover, compare and choose from India's top colleges by course, city or fees with smart filters and rich insights.",
      },
      { property: "og:title", content: "CampusBandhu — Find Your Perfect College" },
      {
        property: "og:description",
        content: "Discover, compare and choose from India's top colleges by course, city or fees.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [course, setCourse] = useState("");

  const { colleges, isLoading, error } = useColleges();
  const { allCities, allCourses } = useMemo(() => filterOptionsFromColleges(colleges), [colleges]);
  const featured = useMemo(() => colleges.slice(0, 6), [colleges]);
  const cityCount = useMemo(
    () => new Set(colleges.map((c) => c.city).filter(Boolean)).size,
    [colleges],
  );
  const avgRating = useMemo(() => {
    if (!colleges.length) return null;
    return (colleges.reduce((s, c) => s + c.rating, 0) / colleges.length).toFixed(1);
  }, [colleges]);
  const topRanked = useMemo(
    () => colleges.filter((c) => c.ranking > 0 && c.ranking <= 200).length,
    [colleges],
  );

  const stats = useMemo(
    () => [
      {
        icon: BookOpen,
        label: "Colleges Listed",
        value: colleges.length ? colleges.length.toLocaleString("en-IN") : isLoading ? "…" : "0",
      },
      {
        icon: Users,
        label: "Cities",
        value: cityCount ? `${cityCount}` : isLoading ? "…" : "0",
      },
      {
        icon: Award,
        label: "Top 200 ranked",
        value: topRanked ? topRanked.toLocaleString("en-IN") : isLoading ? "…" : "0",
      },
      {
        icon: Globe,
        label: "Avg. rating",
        value: avgRating ? `${avgRating} / 5` : isLoading ? "…" : "—",
      },
    ],
    [colleges.length, cityCount, topRanked, avgRating, isLoading],
  );

  const categories = useMemo(
    () =>
      (
        [
          {
            icon: GraduationCap,
            label: "Engineering",
            related: ["B.Tech", "M.Tech"],
            color: "bg-primary/15 text-primary",
          },
          {
            icon: Building2,
            label: "Management",
            related: ["MBA", "BBA"],
            color: "bg-coral/25 text-coral-foreground",
          },
          {
            icon: Heart,
            label: "Medical",
            related: ["MBBS"],
            color: "bg-mint/30 text-mint-foreground",
          },
          {
            icon: Compass,
            label: "Design & Arts",
            related: ["Design", "BA"],
            color: "bg-amber/30 text-amber-foreground",
          },
          {
            icon: ShieldCheck,
            label: "Law",
            related: ["Law"],
            color: "bg-accent text-accent-foreground",
          },
          {
            icon: TrendingUp,
            label: "Commerce",
            related: ["B.Com", "BBA", "MBA"],
            color: "bg-primary/15 text-primary",
          },
        ] as Array<{
          icon: typeof GraduationCap;
          label: string;
          related: string[];
          color: string;
        }>
      ).map((c) => ({
        ...c,
        count: colleges.filter((co) => co.courses.some((x) => c.related.includes(x))).length,
      })),
    [colleges],
  );

  const popularCourses = useMemo((): string[] => {
    if (allCourses.length) return allCourses.slice(0, 5);
    return ["B.Tech", "MBA", "MBBS", "Design", "Law"];
  }, [allCourses]);

  const trustLogos = ["IIT", "IIM", "BITS", "NIT", "AIIMS", "NLSIU", "ISI", "DU", "JNU", "VIT"];

  const testimonials = [
    {
      name: "Aarav Sharma",
      role: "B.Tech, IIT Delhi",
      text: "CampusBandhu made comparing colleges so easy. The placement data was a game-changer for me.",
      avatar: "AS",
    },
    {
      name: "Priya Iyer",
      role: "MBA, IIM Bangalore",
      text: "I loved how friendly the search felt. Found my dream school in under 10 minutes!",
      avatar: "PI",
    },
    {
      name: "Rahul Verma",
      role: "MBBS, AIIMS",
      text: "The detailed fee breakdowns and contact info saved me hours of research.",
      avatar: "RV",
    },
    {
      name: "Sara Khan",
      role: "Design, NID",
      text: "Beautifully built and super smooth. It just works — and it's actually fun to use.",
      avatar: "SK",
    },
  ];

  const faqs = [
    {
      q: "Is CampusBandhu free to use?",
      a: "Yes — exploring, comparing and contacting colleges on CampusBandhu is completely free for students.",
    },
    {
      q: "How current is the data?",
      a: "Our team updates rankings, fees and placement records every admission cycle and verifies key details monthly.",
    },
    {
      q: "Can I shortlist and compare colleges?",
      a: "Absolutely. Filter by city, fees and course, then open detailed profiles to compare side-by-side.",
    },
    {
      q: "Do you help with applications?",
      a: "We connect you directly with college admission offices and counsellors via the Contact tab on each profile.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-soft" />
        <div className="absolute -top-32 -left-20 h-[28rem] w-[28rem] rounded-full bg-primary/20 blur-3xl animate-blob" />
        <div
          className="absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-coral/25 blur-3xl animate-blob"
          style={{ animationDelay: "4s" }}
        />

        {/* Decorative vectors */}
        <DotGrid className="absolute top-20 right-10 h-40 w-40 text-primary/30 hidden md:block" />
        <BlobVector className="absolute top-40 left-4 h-16 w-16 text-amber/40 animate-spin-slow hidden md:block" />
        <Sparkle className="absolute top-32 right-1/3 h-6 w-6 text-primary animate-pulse" />
        <StarDoodle className="absolute bottom-40 left-1/4 h-8 w-8 text-coral animate-float" />
        <CircleStroke className="absolute top-1/2 right-8 h-24 w-24 text-primary/30 animate-spin-slow hidden lg:block" />

        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-32 lg:pt-24 lg:pb-40 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-in-up">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/80 backdrop-blur border border-border text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> India's smartest college finder
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.05] tracking-tight">
              Find the college
              <br />
              that{" "}
              <span className="relative inline-block">
                <span className="text-gradient">fits your future</span>
                <Squiggle className="absolute -bottom-3 left-0 w-full text-primary/60" />
              </span>
              .
            </h1>
            <p className="mt-7 text-lg text-muted-foreground max-w-xl">
              {error && !isLoading ? (
                <span className="text-destructive">{error}</span>
              ) : colleges.length > 0 ? (
                <>
                  Explore {colleges.length.toLocaleString("en-IN")} colleges from the live directory
                  — filter by course, city, fees and placements in one place.
                </>
              ) : isLoading ? (
                "Loading the college directory from Supabase…"
              ) : (
                "Could not load colleges from Supabase — check VITE_SUPABASE_* in .env.local and seed the directory (see supabase/seed_directory_data.sql)."
              )}
            </p>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="mt-8 rounded-3xl bg-card shadow-card border border-border p-3 grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_auto] gap-2 animate-scale-in"
            >
              <label className="relative flex items-center gap-2 px-4 rounded-2xl bg-secondary/60 focus-within:bg-secondary transition">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search college or course..."
                  className="w-full py-3 bg-transparent outline-none text-sm"
                />
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="px-4 py-3 rounded-2xl bg-secondary/60 outline-none text-sm hover:bg-secondary transition"
              >
                <option value="">Any city</option>
                {allCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="px-4 py-3 rounded-2xl bg-secondary/60 outline-none text-sm hover:bg-secondary transition"
              >
                <option value="">Any course</option>
                {allCourses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <Link
                to="/colleges"
                search={{ q, city, course, maxFees: 1500000 }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-primary text-primary-foreground font-semibold shadow-soft hover:shadow-glow transition-all hover:-translate-y-0.5 animate-pulse-glow"
              >
                Search <ArrowRight className="h-4 w-4" />
              </Link>
            </form>

            <div className="mt-5">
              <Link
                to="/lead-capture"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/30 bg-primary/5 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition"
              >
                Get personalised college matches <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 text-xs">
              <span className="text-muted-foreground mr-1">Popular:</span>
              {popularCourses.map((t) => (
                <Link
                  key={t}
                  to="/colleges"
                  search={{ q: "", city: "", course: t, maxFees: 1500000 }}
                  className="px-3 py-1 rounded-full bg-background border border-border hover:bg-primary hover:text-primary-foreground hover:border-transparent transition-all hover:-translate-y-0.5"
                >
                  {t}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative animate-fade-in-up" style={{ animationDelay: "150ms" }}>
            <div className="absolute -inset-4 bg-gradient-primary opacity-20 blur-2xl rounded-[3rem] animate-tilt" />
            <div className="relative rounded-[2rem] overflow-hidden shadow-glow">
              <img
                src={heroImg}
                alt="Students exploring colleges"
                width={1536}
                height={1024}
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto"
              />
            </div>
            <div className="absolute -left-4 lg:-left-10 top-10 bg-card rounded-2xl shadow-card p-3 flex items-center gap-3 animate-float">
              <span className="h-10 w-10 grid place-items-center rounded-xl bg-mint/30">
                <Star className="h-5 w-5 text-mint-foreground fill-current" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Avg. Rating</p>
                <p className="text-sm font-bold">
                  {avgRating ? `${avgRating} / 5` : isLoading ? "…" : "—"}
                </p>
              </div>
            </div>
            <div
              className="absolute -right-4 lg:-right-6 bottom-8 bg-card rounded-2xl shadow-card p-3 flex items-center gap-3 animate-float"
              style={{ animationDelay: "1.5s" }}
            >
              <span className="h-10 w-10 grid place-items-center rounded-xl bg-coral/30">
                <MapPin className="h-5 w-5 text-coral-foreground" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Across</p>
                <p className="text-sm font-bold">
                  {cityCount > 0 ? `${cityCount} cities` : isLoading ? "…" : "—"}
                </p>
              </div>
            </div>
            <div
              className="absolute right-1/4 -top-4 bg-card rounded-2xl shadow-card p-3 flex items-center gap-3 animate-float"
              style={{ animationDelay: "2.5s" }}
            >
              <span className="h-10 w-10 grid place-items-center rounded-xl bg-amber/30">
                <TrendingUp className="h-5 w-5 text-amber-foreground" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Placements</p>
                <p className="text-sm font-bold">
                  {colleges.length
                    ? `${(
                        colleges.reduce((s, c) => s + (c.placement?.placementRate ?? 0), 0) /
                        colleges.length
                      ).toFixed(0)}% avg.`
                    : isLoading
                      ? "…"
                      : "—"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Wave divider into stats */}
        <div className="absolute bottom-0 left-0 right-0 text-background pointer-events-none">
          <WaveDivider className="w-full h-20" />
        </div>
      </section>

      {/* STATS — moved below hero, no overlap */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 -mt-2 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 rounded-3xl bg-card border border-border shadow-card p-6 md:p-8">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="flex items-center gap-3 animate-fade-in-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
            >
              <span className="h-12 w-12 shrink-0 grid place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-soft">
                <s.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-2xl md:text-3xl font-extrabold leading-tight">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TRUST MARQUEE */}
      <section className="mt-20 overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Trusted by students of
          </p>
        </div>
        <div className="relative">
          <div className="flex gap-12 animate-marquee whitespace-nowrap w-max">
            {[...trustLogos, ...trustLogos].map((l, i) => (
              <span
                key={i}
                className="text-3xl md:text-4xl font-black text-foreground/20 hover:text-primary transition-colors"
              >
                {l}
              </span>
            ))}
          </div>
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-background to-transparent pointer-events-none" />
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mt-28 relative">
        <BlobVector className="absolute -top-10 -right-6 h-24 w-24 text-coral/30 animate-spin-slow" />
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Browse by stream
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
            Pick your <span className="text-gradient">path</span>
          </h2>
          <p className="text-muted-foreground mt-3">
            Explore colleges grouped by what you love to study.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-10">
          {categories.map((c, i) => (
            <Link
              key={c.label}
              to="/colleges"
              search={{ q: "", city: "", course: c.related[0] ?? "", maxFees: 1500000 }}
              className="group relative rounded-3xl bg-card border border-border p-5 text-center hover-lift overflow-hidden animate-fade-in-up"
              style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}
            >
              <span
                className={`mx-auto h-14 w-14 grid place-items-center rounded-2xl ${c.color} group-hover:scale-110 transition-transform`}
              >
                <c.icon className="h-6 w-6" />
              </span>
              <p className="mt-3 font-bold text-sm">{c.label}</p>
              <p className="text-xs text-muted-foreground">{c.count} colleges</p>
              <ArrowRight className="absolute bottom-3 right-3 h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED COLLEGES */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mt-28 relative">
        <Sparkle className="absolute -top-2 left-10 h-5 w-5 text-amber animate-pulse" />
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Featured
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight">
              Top picks <span className="text-gradient">handpicked</span> for you
            </h2>
            <p className="text-muted-foreground mt-2 max-w-xl">
              Explore the most loved colleges based on rankings, placements and student reviews.
            </p>
          </div>
          <Link
            to="/colleges"
            search={{ q: "", city: "", course: "", maxFees: 1500000 }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary story-link"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading && colleges.length === 0 ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[340px] rounded-3xl bg-muted/60 animate-pulse" />
            ))
          ) : featured.length ? (
            featured.map((c, i) => <CollegeCard key={c.id} college={c} index={i} />)
          ) : (
            <p className="text-muted-foreground col-span-full text-center py-12">
              No colleges loaded yet. Check Supabase env vars and run supabase/seed_directory_data.sql in the SQL Editor.
            </p>
          )}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mt-28 relative">
        <DotGrid className="absolute top-0 left-0 h-32 w-32 text-primary/20" />
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="rounded-[2rem] bg-gradient-primary p-1 shadow-glow">
              <div className="rounded-[1.85rem] bg-card p-8 grid grid-cols-2 gap-4">
                {[
                  { icon: ShieldCheck, t: "Verified Data", d: "Every fee & ranking checked." },
                  {
                    icon: Zap,
                    t: "Lightning Fast",
                    d: "Filter the full directory in milliseconds.",
                  },
                  {
                    icon: Heart,
                    t: "Loved by Students",
                    d: avgRating
                      ? `${avgRating} avg. rating in your directory.`
                      : "Ratings from your live data.",
                  },
                  { icon: MessageCircle, t: "Real Support", d: "Counsellors a click away." },
                ].map((f, i) => (
                  <div
                    key={f.t}
                    className="rounded-2xl bg-secondary/60 p-4 hover:bg-secondary transition-all hover:-translate-y-1 animate-fade-in-up"
                    style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
                  >
                    <span className="h-10 w-10 grid place-items-center rounded-xl bg-gradient-primary text-primary-foreground">
                      <f.icon className="h-5 w-5" />
                    </span>
                    <p className="mt-3 font-bold text-sm">{f.t}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.d}</p>
                  </div>
                ))}
              </div>
            </div>
            <StarDoodle className="absolute -top-6 -right-6 h-10 w-10 text-amber animate-float" />
            <CircleStroke className="absolute -bottom-8 -left-8 h-20 w-20 text-coral animate-spin-slow" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Why CampusBandhu
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
              Built for <span className="text-gradient">curious minds</span> like yours
            </h2>
            <p className="text-muted-foreground mt-4">
              We obsess over making college discovery delightful — beautiful design, accurate data,
              and zero noise.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Compare colleges side-by-side with rich profiles",
                "Smart filters for fees, location, course & more",
                "Direct contact details for every campus",
                "Updated placement & ranking data each cycle",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 h-5 w-5 grid place-items-center rounded-full bg-mint/40 shrink-0">
                    <CheckCircle2 className="h-3.5 w-3.5 text-mint-foreground" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/colleges"
                search={{ q: "", city: "", course: "", maxFees: 1500000 }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-primary text-primary-foreground font-semibold hover:-translate-y-0.5 transition-transform shadow-soft"
              >
                Explore Colleges <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-secondary text-foreground font-semibold hover:bg-secondary/70 transition"
              >
                <PlayCircle className="h-4 w-4" /> Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mt-28 relative">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Process</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">How it works</h2>
          <p className="text-muted-foreground mt-2">Three friendly steps to your dream college.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-10 relative">
          <ArrowDoodle className="hidden md:block absolute top-12 left-1/4 w-32 text-primary/30" />
          <ArrowDoodle className="hidden md:block absolute top-12 left-2/3 w-32 text-coral/40" />
          {[
            { n: "01", t: "Search", d: "Tell us your course, city or college name.", icon: Search },
            {
              n: "02",
              t: "Compare",
              d: "Filter by fees, rankings and placement records.",
              icon: TrendingUp,
            },
            {
              n: "03",
              t: "Connect",
              d: "Visit detailed pages and reach out instantly.",
              icon: MessageCircle,
            },
          ].map((s, i) => (
            <div
              key={s.n}
              className="relative rounded-3xl p-6 bg-card border border-border hover-lift overflow-hidden animate-fade-in-up"
              style={{ animationDelay: `${i * 100}ms`, animationFillMode: "backwards" }}
            >
              <span className="absolute -top-6 -right-2 text-7xl font-black text-primary/10 select-none">
                {s.n}
              </span>
              <span className="h-12 w-12 grid place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-soft">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-xl font-bold">{s.t}</h3>
              <p className="text-muted-foreground mt-2 text-sm">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mt-28 relative">
        <BlobVector className="absolute -top-8 right-0 h-24 w-24 text-primary/20 animate-spin-slow" />
        <Sparkle className="absolute top-10 left-1/4 h-5 w-5 text-coral animate-pulse" />
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Loved by students
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
            Real stories, <span className="text-gradient">real wins</span>
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              className="relative rounded-3xl bg-card border border-border p-6 hover-lift animate-fade-in-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
            >
              <Quote className="absolute top-4 right-4 h-6 w-6 text-primary/20" />
              <div className="flex gap-0.5 text-amber">
                {Array.from({ length: 5 }).map((_, k) => (
                  <Star key={k} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed">"{t.text}"</p>
              <div className="mt-5 flex items-center gap-3">
                <span className="h-10 w-10 grid place-items-center rounded-full bg-gradient-primary text-primary-foreground text-sm font-bold">
                  {t.avatar}
                </span>
                <div>
                  <p className="text-sm font-bold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mt-28">
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">FAQ</span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
              Got <span className="text-gradient">questions?</span>
            </h2>
            <p className="text-muted-foreground mt-3">
              Everything you need to know before getting started.
            </p>
            <div className="mt-6 relative">
              <CircleStroke className="h-32 w-32 text-primary/30 animate-spin-slow" />
              <Sparkle className="absolute top-6 left-10 h-5 w-5 text-amber animate-pulse" />
            </div>
          </div>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <details
                key={f.q}
                className="group rounded-2xl bg-card border border-border p-5 hover:border-primary/40 transition animate-fade-in-up"
                style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}
              >
                <summary className="flex items-center justify-between cursor-pointer list-none font-semibold text-sm">
                  {f.q}
                  <span className="h-7 w-7 grid place-items-center rounded-full bg-secondary group-open:bg-gradient-primary group-open:text-primary-foreground transition-all group-open:rotate-45">
                    <span className="text-lg leading-none">+</span>
                  </span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mt-28 mb-20">
        <div className="relative rounded-[2.5rem] overflow-hidden bg-gradient-hero text-primary-foreground p-10 md:p-14 shadow-glow">
          <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-white/15 blur-3xl animate-blob" />
          <div
            className="absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-white/10 blur-3xl animate-blob"
            style={{ animationDelay: "3s" }}
          />
          <DotGrid className="absolute top-6 right-6 h-32 w-32 text-white/20" />
          <StarDoodle className="absolute bottom-10 left-10 h-10 w-10 text-white/40 animate-float" />
          <Sparkle className="absolute top-12 left-1/3 h-6 w-6 text-white/60 animate-pulse" />

          <div className="relative grid md:grid-cols-[1.6fr_1fr] gap-6 items-center">
            <div>
              <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                Ready to find your campus?
              </h3>
              <p className="mt-3 text-white/85 max-w-xl">
                Join 850,000+ students who used CampusBandhu to choose with confidence.
              </p>
            </div>
            <Link
              to="/colleges"
              search={{ q: "", city: "", course: "", maxFees: 1500000 }}
              className="justify-self-start md:justify-self-end inline-flex items-center gap-2 px-7 py-4 rounded-full bg-background text-foreground font-bold hover:scale-105 transition-transform"
            >
              Start Exploring <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
