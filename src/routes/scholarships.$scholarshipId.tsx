import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  GraduationCap,
  IndianRupee,
  Loader2,
  Building2,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { scholarships as fallbackScholarships, type Scholarship } from "@/data/extras";
import { useScholarships } from "@/hooks/useScholarships";

const accentByCat: Record<string, string> = {
  Merit: "bg-primary/15 text-primary",
  Need: "bg-mint/30 text-mint-foreground",
  Minority: "bg-amber/25 text-amber-foreground",
  Sports: "bg-coral/20 text-coral-foreground",
  Women: "bg-accent text-accent-foreground",
};

export const Route = createFileRoute("/scholarships/$scholarshipId")({
  head: () => ({
    meta: [{ title: "Scholarship details — CampusBandhu" }],
  }),
  component: ScholarshipDetail,
});

function findScholarship(all: Scholarship[], id: string): Scholarship | undefined {
  return all.find((s) => s.id === id);
}

function ScholarshipDetail() {
  const { scholarshipId } = Route.useParams();
  const { scholarships, isLoading, error } = useScholarships();
  const merged = scholarships.length > 0 ? scholarships : fallbackScholarships;
  const found = findScholarship(merged, scholarshipId);

  useEffect(() => {
    if (found) document.title = `${found.title} — CampusBandhu`;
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
              <Loader2 className="h-5 w-5 animate-spin" /> Loading scholarship…
            </div>
          ) : (
            <div className="text-center max-w-md">
              <h1 className="text-2xl font-bold">Scholarship not found</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {error
                  ? error
                  : `We couldn't find a scholarship with id "${scholarshipId}".`}
              </p>
              <Link
                to="/scholarships"
                className="mt-5 inline-block px-5 py-2.5 rounded-full bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-soft hover:shadow-glow transition"
              >
                Browse all scholarships
              </Link>
            </div>
          )}
        </div>
        <Footer />
      </div>
    );
  }

  const s = found;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="relative bg-gradient-hero text-primary-foreground overflow-hidden shrink-0">
        {s.coverImageUrl ? (
          <>
            <img
              src={s.coverImageUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />
          </>
        ) : (
          <>
            <div className="absolute -top-20 -left-10 h-80 w-80 rounded-full bg-white/15 blur-3xl animate-blob" />
            <div
              className="absolute -bottom-24 -right-10 h-96 w-96 rounded-full bg-white/10 blur-3xl animate-blob"
              style={{ animationDelay: "3s" }}
            />
          </>
        )}
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Link
            to="/scholarships"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> All scholarships
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-bold ${accentByCat[s.category] ?? "bg-white/20"}`}
            >
              {s.category}
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-white/20 font-semibold">{s.level}</span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight max-w-4xl animate-fade-in-up">
            {s.title}
          </h1>
          {s.provider && (
            <p className="mt-2 text-white/90 inline-flex items-center gap-2">
              <Building2 className="h-4 w-4" /> {s.provider}
            </p>
          )}
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 flex-1">
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { icon: IndianRupee, label: "Award amount", value: s.amount || "Varies" },
            { icon: Calendar, label: "Application deadline", value: s.deadline || "See provider" },
            { icon: GraduationCap, label: "Study level", value: s.level },
          ].map((item, i) => (
            <div
              key={item.label}
              className="rounded-2xl border border-border bg-card p-5 hover-lift animate-fade-in-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
            >
              <span className="h-10 w-10 grid place-items-center rounded-xl bg-gradient-primary text-primary-foreground">
                <item.icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">{item.label}</p>
              <p className="text-lg font-bold">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-card">
          <h2 className="flex items-center gap-2 font-bold text-lg mb-4">
            <CheckCircle2 className="h-5 w-5 text-primary" /> Eligibility
          </h2>
          <p className="text-foreground/90 leading-relaxed">
            {s.eligibility ||
              "Eligibility criteria are published by the awarding body. Check the official notice for full details."}
          </p>
        </div>

        <div className="rounded-3xl border border-border bg-gradient-soft p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-bold text-lg mb-3">
            <Award className="h-5 w-5 text-primary" /> How to apply
          </h2>
          <ol className="space-y-3 text-sm text-muted-foreground list-decimal list-inside">
            <li>Confirm you meet the eligibility criteria above.</li>
            <li>Visit the official {s.provider || "scholarship"} portal and note required documents.</li>
            <li>
              Submit before the deadline:{" "}
              <strong className="text-foreground">{s.deadline || "as listed by provider"}</strong>.
            </li>
            <li>Keep copies of your application and acknowledgment for follow-up.</li>
          </ol>
          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-soft hover:shadow-glow transition"
          >
            Need help? Talk to our team
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
