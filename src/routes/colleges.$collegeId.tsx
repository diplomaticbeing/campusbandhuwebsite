import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, type ComponentType, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  Star,
  MapPin,
  Phone,
  Mail,
  Globe,
  Calendar,
  IndianRupee,
  TrendingUp,
  Award,
  Users,
  Building2,
  GraduationCap,
  CheckCircle2,
  Heart,
  GitCompareArrows,
  Loader2,
  BookOpen,
  Banknote,
  Briefcase,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { formatINR, type College } from "@/data/colleges";
import { useColleges } from "@/hooks/useColleges";
import { useCompare, pushRecent } from "@/hooks/useShortlist";
import { useAuthenticatedShortlist } from "@/hooks/useAuthenticatedShortlist";
import { useAuth } from "@clerk/react";
import {
  buildCallbackLeadPayload,
  leadEmailSchema,
  leadNameSchema,
  leadPhoneSchema,
  submitStudentLead,
} from "@/lib/leads";

const SECTIONS = [
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "courses", label: "Courses", icon: GraduationCap },
  { id: "fees", label: "Fees", icon: Banknote },
  { id: "placements", label: "Placements", icon: Briefcase },
  { id: "contact", label: "Contact", icon: Phone },
] as const;

export const Route = createFileRoute("/colleges/$collegeId")({
  head: () => ({
    meta: [{ title: "College details — CampusBandhu" }],
  }),
  component: CollegeDetail,
});

function CollegeDetail() {
  const { collegeId } = Route.useParams();
  const { colleges, isLoading, error } = useColleges();
  const found = colleges.find((c) => c.id === collegeId);
  const { has: isSaved, toggle: toggleSave } = useAuthenticatedShortlist();
  const { has: isCompared, toggle: toggleCompare } = useCompare();

  useEffect(() => {
    if (found) {
      pushRecent(found.id);
      document.title = `${found.name} — CampusBandhu`;
    }
    return () => {
      document.title = "CampusBandhu — Find your college";
    };
  }, [found]);

  if (!found) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 grid place-items-center flex-1">
          {isLoading ? (
            <div className="flex items-center gap-3 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading college…
            </div>
          ) : (
            <div className="text-center max-w-md">
              <h1 className="text-2xl font-bold">College not found</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {error
                  ? error
                  : `We couldn't find a college with id "${collegeId}". It may have been removed from the directory.`}
              </p>
              <Link
                to="/colleges"
                search={{ q: "", city: "", course: "", maxFees: 1500000 }}
                className="mt-5 inline-block px-5 py-2.5 rounded-full bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-soft hover:shadow-glow transition"
              >
                Browse all colleges
              </Link>
            </div>
          )}
        </div>
        <Footer />
      </div>
    );
  }

  const college = found;
  const saved = isSaved(college.id);
  const compared = isCompared(college.id);
  const p = college.placement;
  const feesTotal4yr = college.feesPerYear * 4;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero */}
      <section className="relative bg-gradient-hero text-primary-foreground overflow-hidden shrink-0">
        {college.coverImageUrl ? (
          <>
            <img
              src={college.coverImageUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/70" />
          </>
        ) : null}
        <div className="absolute -top-20 -left-10 h-80 w-80 rounded-full bg-white/15 blur-3xl animate-blob" />
        <div
          className="absolute -bottom-24 -right-10 h-96 w-96 rounded-full bg-white/10 blur-3xl animate-blob"
          style={{ animationDelay: "3s" }}
        />

        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Link
            to="/colleges"
            search={{ q: "", city: "", course: "", maxFees: 1500000 }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all colleges
          </Link>

          <div className="mt-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 animate-fade-in-up">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur">
                  #{college.ranking} Ranked
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur">
                  {college.type}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Est. {college.established}
                </span>
              </div>
              <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight max-w-4xl">
                {college.name}
              </h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/90">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {college.city}, {college.state}
                </span>
                <span className="text-white/50 hidden sm:inline">·</span>
                <span className="text-white/85 line-clamp-2 sm:line-clamp-1">
                  {college.contact.address}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <StatPill icon={Star} label="Rating" value={`${college.rating} / 5`} />
              <StatPill icon={TrendingUp} label="Avg Pkg" value={`₹${p.avgPackage} LPA`} />
              <StatPill icon={Award} label="Placement" value={`${p.placementRate}%`} />
              <button
                type="button"
                onClick={() => {
                  const changed = toggleSave(college.id);
                  if (changed) {
                    toast.success(saved ? "Removed from shortlist" : "Saved to shortlist");
                  }
                }}
                className={`h-12 w-12 grid place-items-center rounded-2xl backdrop-blur border transition-all hover:-translate-y-0.5 active:scale-95 ${saved ? "bg-coral text-coral-foreground border-coral" : "bg-white/15 border-white/20 hover:bg-white/25"}`}
                aria-label="Save"
              >
                <Heart className={`h-5 w-5 ${saved ? "fill-current" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleCompare(college.id);
                  toast.success(compared ? "Removed from compare" : "Added to compare");
                }}
                className={`h-12 w-12 grid place-items-center rounded-2xl backdrop-blur border transition-all hover:-translate-y-0.5 active:scale-95 ${compared ? "bg-mint text-mint-foreground border-mint" : "bg-white/15 border-white/20 hover:bg-white/25"}`}
                aria-label="Compare"
              >
                <GitCompareArrows className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* In-page navigation */}
      <nav className="sticky top-16 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto py-2.5">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="inline-flex items-center gap-1.5 shrink-0 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* All details — single scrollable page */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 grid lg:grid-cols-[1fr_min(340px,100%)] gap-10 lg:gap-12">
        <div className="space-y-14 min-w-0">
          {/* At a glance */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Fees / year", value: formatINR(college.feesPerYear) },
              { label: "Courses", value: String(college.courses.length) },
              { label: "Highest pkg", value: `₹${p.highestPackage} L` },
              { label: "Placed", value: `${p.placementRate}%` },
            ].map((x) => (
              <div
                key={x.label}
                className="rounded-2xl border border-border bg-card p-4 text-center shadow-sm"
              >
                <p className="text-[10px] sm:text-xs uppercase tracking-wide text-muted-foreground font-semibold">
                  {x.label}
                </p>
                <p className="mt-1 text-sm sm:text-lg font-extrabold text-gradient">{x.value}</p>
              </div>
            ))}
          </div>

          <section id="overview" className="scroll-mt-36 space-y-6">
            <h2 className="text-xl font-bold tracking-tight border-b border-border pb-2">
              Overview
            </h2>
            <Card title="About the college" icon={Building2}>
              <p className="text-muted-foreground leading-relaxed">{college.about}</p>
            </Card>
            {college.galleryImageUrls && college.galleryImageUrls.length > 0 ? (
              <Card title="Campus photos" icon={Building2}>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {college.galleryImageUrls.map((url) => (
                    <div
                      key={url}
                      className="aspect-video rounded-xl overflow-hidden border bg-muted"
                    >
                      <img src={url} alt="" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { icon: Users, label: "Type", value: college.type },
                { icon: Calendar, label: "Established", value: college.established },
                { icon: GraduationCap, label: "Programmes listed", value: college.courses.length },
                { icon: Award, label: "NIRF rank", value: `#${college.ranking}` },
              ].map((s, i) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-border p-4 bg-card hover-lift animate-fade-in-up"
                  style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}
                >
                  <span className="h-10 w-10 grid place-items-center rounded-xl bg-secondary">
                    <s.icon className="h-5 w-5 text-primary" />
                  </span>
                  <p className="mt-3 text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-bold">{s.value}</p>
                </div>
              ))}
            </div>
            <Card title="Highlights" icon={Star}>
              <ul className="grid sm:grid-cols-2 gap-2">
                {college.tags.map((t) => (
                  <li key={t} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-mint-foreground shrink-0" /> {t}
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <section id="courses" className="scroll-mt-36 space-y-4">
            <h2 className="text-xl font-bold tracking-tight border-b border-border pb-2">
              Courses offered
            </h2>
            <Card title="All programmes" icon={GraduationCap}>
              <div className="grid sm:grid-cols-2 gap-3">
                {college.courses.map((c, i) => (
                  <div
                    key={c}
                    className="flex items-center justify-between p-4 rounded-2xl bg-secondary/60 hover:bg-secondary transition-all hover:-translate-y-0.5 animate-fade-in-up"
                    style={{ animationDelay: `${i * 40}ms`, animationFillMode: "backwards" }}
                  >
                    <div>
                      <p className="font-bold">{c}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Check brochure for duration & intake
                      </p>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-mint/30 text-mint-foreground font-semibold">
                      Listed
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          <section id="fees" className="scroll-mt-36 space-y-4">
            <h2 className="text-xl font-bold tracking-tight border-b border-border pb-2">Fees</h2>
            <Card title="Fee structure" icon={IndianRupee}>
              <div className="grid sm:grid-cols-3 gap-4">
                <FeeBox label="Per year" value={formatINR(college.feesPerYear)} />
                <FeeBox
                  label="Per semester (est.)"
                  value={formatINR(Math.round(college.feesPerYear / 2))}
                />
                <FeeBox label="4 years (indicative)" value={formatINR(feesTotal4yr)} />
              </div>
              <p className="mt-5 text-sm text-muted-foreground">
                Figures are indicative from the directory. Hostel, exam and other fees may apply —
                confirm on the official site.
              </p>
            </Card>
            <Card title="Scholarships" icon={Award}>
              <ul className="space-y-2 text-sm">
                {[
                  "Merit-based scholarships (varies by institute)",
                  "Need-based financial aid where available",
                  "Sports, cultural and reserved quotas per government norms",
                ].map((s) => (
                  <li key={s} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-mint-foreground shrink-0" /> {s}
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <section id="placements" className="scroll-mt-36 space-y-4">
            <h2 className="text-xl font-bold tracking-tight border-b border-border pb-2">
              Placements
            </h2>
            <Card title="Placement snapshot" icon={TrendingUp}>
              <div className="grid sm:grid-cols-3 gap-4">
                <FeeBox label="Average package" value={`₹${p.avgPackage} LPA`} />
                <FeeBox label="Highest package" value={`₹${p.highestPackage} LPA`} />
                <FeeBox label="Placement rate" value={`${p.placementRate}%`} />
              </div>
              <div className="mt-6">
                <p className="text-sm text-muted-foreground mb-2">Placement rate</p>
                <div className="h-3 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full bg-gradient-primary rounded-full transition-[width] duration-1000"
                    style={{ width: `${Math.min(100, p.placementRate)}%` }}
                  />
                </div>
              </div>
            </Card>
            <Card title="Top recruiters" icon={Building2}>
              <div className="flex flex-wrap gap-2">
                {p.topRecruiters.map((r, i) => (
                  <span
                    key={r}
                    className="px-3 py-1.5 rounded-full bg-secondary text-sm font-medium hover:bg-gradient-primary hover:text-primary-foreground transition-all hover:-translate-y-0.5 animate-fade-in-up"
                    style={{ animationDelay: `${i * 40}ms`, animationFillMode: "backwards" }}
                  >
                    {r}
                  </span>
                ))}
              </div>
            </Card>
          </section>

          <section id="contact" className="scroll-mt-36 space-y-4 pb-4 lg:hidden">
            <h2 className="text-xl font-bold tracking-tight border-b border-border pb-2">
              Contact
            </h2>
            <ContactBlock college={college} />
          </section>
        </div>

        <aside className="lg:sticky lg:top-36 self-start space-y-6">
          <div className="rounded-3xl border border-border bg-gradient-card p-6 shadow-card">
            <h3 className="font-bold text-lg">Request a callback</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Interested in{" "}
              <span className="text-foreground font-medium">{college.name.split(",")[0]}</span>?
              Leave your details — we&apos;ll save them for our counsellors (visible in Admin →
              Leads).
            </p>
            <EnquiryForm collegeId={college.id} collegeName={college.name} />
          </div>
          <div className="hidden lg:block rounded-3xl border border-border bg-card p-6 shadow-card">
            <h3 className="font-bold mb-4">Contact</h3>
            <ContactBlock college={college} compact />
          </div>
        </aside>
      </div>

      <Footer />
    </div>
  );
}

function ContactBlock({ college, compact }: { college: College; compact?: boolean }) {
  const items = [
    { icon: MapPin, label: "Address", value: college.contact.address },
    {
      icon: Phone,
      label: "Phone",
      value: college.contact.phone,
      href: `tel:${college.contact.phone}`,
    },
    {
      icon: Mail,
      label: "Email",
      value: college.contact.email,
      href: `mailto:${college.contact.email}`,
    },
    {
      icon: Globe,
      label: "Website",
      value: college.contact.website,
      href: college.contact.website.startsWith("http")
        ? college.contact.website
        : `https://${college.contact.website}`,
    },
  ];
  return (
    <div className={compact ? "space-y-3" : "grid sm:grid-cols-2 gap-3"}>
      {items.map((it, i) => (
        <a
          key={it.label}
          href={it.href ?? "#"}
          target={it.href?.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer"
          className="flex items-start gap-3 p-4 rounded-2xl bg-secondary/60 hover:bg-secondary transition-all hover:-translate-y-0.5 animate-fade-in-up"
          style={{ animationDelay: `${i * 50}ms`, animationFillMode: "backwards" }}
        >
          <span className="h-10 w-10 grid place-items-center rounded-xl bg-gradient-primary text-primary-foreground shrink-0">
            <it.icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{it.label}</p>
            <p className="font-semibold text-sm break-words">{it.value}</p>
          </div>
        </a>
      ))}
    </div>
  );
}

function StatPill({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/15 backdrop-blur border border-white/20">
      <Icon className="h-4 w-4" />
      <div>
        <p className="text-[10px] uppercase tracking-wider text-white/75">{label}</p>
        <p className="font-bold text-sm">{value}</p>
      </div>
    </div>
  );
}

function Card({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: ComponentType<{ className?: string }>;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-card">
      <h3 className="flex items-center gap-2 font-bold text-lg mb-4">
        <span className="h-8 w-8 grid place-items-center rounded-xl bg-gradient-primary text-primary-foreground">
          <Icon className="h-4 w-4" />
        </span>
        {title}
      </h3>
      {children}
    </div>
  );
}

function FeeBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-gradient-soft p-4 border border-border">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-extrabold mt-1 text-gradient">{value}</p>
    </div>
  );
}

const enquirySchema = z.object({
  name: leadNameSchema,
  phone: leadPhoneSchema,
  email: leadEmailSchema,
});

function EnquiryForm({ collegeId, collegeName }: { collegeId: string; collegeName: string }) {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string; email?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = enquirySchema.safeParse({ name, phone, email });
    if (!result.success) {
      const errs: typeof errors = {};
      for (const issue of result.error.issues) {
        const k = issue.path[0] as keyof typeof errs;
        if (!errs[k]) errs[k] = issue.message;
      }
      setErrors(errs);
      toast.error("Please fix the highlighted fields");
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const payload = buildCallbackLeadPayload({
        fullName: result.data.name,
        email: result.data.email,
        phone: result.data.phone,
        collegeId,
        collegeName,
        clerkUserId: user?.id,
      });
      await submitStudentLead(payload);
      setDone(true);
      toast.success(`Request sent to ${collegeName.split(",")[0]}`, {
        description: "Saved to our system — a counsellor will contact you soon.",
      });
      setName("");
      setPhone("");
      setEmail("");
      setTimeout(() => setDone(false), 4000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send request. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="mt-4 space-y-3" onSubmit={submit} noValidate>
      <div>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          className={`w-full px-4 py-2.5 rounded-xl bg-background border text-sm outline-none focus:border-primary transition ${errors.name ? "border-destructive" : "border-border"}`}
          placeholder="Your name"
        />
        {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
      </div>
      <div>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          maxLength={15}
          className={`w-full px-4 py-2.5 rounded-xl bg-background border text-sm outline-none focus:border-primary transition ${errors.phone ? "border-destructive" : "border-border"}`}
          placeholder="Phone number"
        />
        {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone}</p>}
      </div>
      <div>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={120}
          type="email"
          className={`w-full px-4 py-2.5 rounded-xl bg-background border text-sm outline-none focus:border-primary transition ${errors.email ? "border-destructive" : "border-border"}`}
          placeholder="Email"
        />
        {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
      </div>
      <button
        type="submit"
        disabled={submitting || done}
        className="w-full py-3 rounded-xl bg-gradient-primary text-primary-foreground font-semibold hover:shadow-glow transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 inline-flex items-center justify-center gap-2"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Sending…
          </>
        ) : done ? (
          <>
            <CheckCircle2 className="h-4 w-4" /> Sent!
          </>
        ) : (
          "Request callback"
        )}
      </button>
    </form>
  );
}
