import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useUser } from "@clerk/react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  MapPin,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { CollegeCard } from "@/components/CollegeCard";
import { useColleges } from "@/hooks/useColleges";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  LEAD_COLLEGE_TYPES,
  LEAD_STREAMS,
  LEAD_STUDY_LEVELS,
  LEAD_TIMELINES,
  type LeadFormData,
  leadToInsertPayload,
  matchCollegesToLead,
} from "@/lib/leads";
import { filterOptionsFromColleges } from "@/data/colleges";

const STEPS = ["About you", "Interests", "Preferences", "Your matches"] as const;

const defaultForm: LeadFormData = {
  fullName: "",
  email: "",
  phone: "",
  stream: "",
  courseInterest: "",
  studyLevel: "",
  preferredCities: [],
  maxFeesPerYear: 500000,
  collegeType: "Any",
  timeline: "",
  notes: "",
};

export function LeadCaptureWizard() {
  const { colleges, isLoading } = useColleges();
  const { user } = useUser();
  const { allCities } = useMemo(() => filterOptionsFromColleges(colleges), [colleges]);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<LeadFormData>(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const matches = useMemo(
    () => (step >= 3 ? matchCollegesToLead(colleges, form) : []),
    [colleges, form, step],
  );

  const topMatchScore = matches[0]?.score ?? 0;

  const patch = (partial: Partial<LeadFormData>) => setForm((f) => ({ ...f, ...partial }));

  const toggleCity = (city: string) => {
    setForm((f) => {
      const has = f.preferredCities.includes(city);
      return {
        ...f,
        preferredCities: has
          ? f.preferredCities.filter((c) => c !== city)
          : [...f.preferredCities, city],
      };
    });
  };

  const canNext = () => {
    if (step === 0) return form.fullName.trim().length >= 2 && form.email.includes("@");
    if (step === 1) return form.stream && form.studyLevel;
    if (step === 2) return form.preferredCities.length > 0;
    return true;
  };

  const submitLead = async () => {
    if (!isSupabaseConfigured) {
      toast.error("Supabase is not configured. Cannot save your lead.");
      return;
    }
    setSubmitting(true);
    try {
      const matchedIds = matches.map((m) => m.college.id);
      const payload = leadToInsertPayload(form, matchedIds, topMatchScore, user?.id);
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.from("student_leads").insert(payload);
      if (error) throw error;
      setSubmitted(true);
      toast.success("Thanks! We saved your preferences and matches.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save lead");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto text-center py-12 px-4">
        <CheckCircle2 className="h-14 w-14 text-mint mx-auto" />
        <h2 className="mt-4 text-2xl font-bold">You&apos;re all set!</h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Our counsellors will use your answers to suggest the best-fit colleges. Browse your matches
          below anytime.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
          <Button className="rounded-full" asChild>
            <Link to="/colleges" search={{ q: "", city: "", course: "", maxFees: 1500000 }}>
              Browse colleges
            </Link>
          </Button>
          <Button variant="outline" className="rounded-full" asChild>
            <Link to="/">Back home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex-1 flex flex-col gap-1">
            <div
              className={`h-1.5 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-border"}`}
            />
            <span
              className={`text-[10px] sm:text-xs font-medium hidden sm:block ${i === step ? "text-foreground" : "text-muted-foreground"}`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-4 animate-fade-in">
          <h2 className="text-xl font-bold">Tell us about you</h2>
          <p className="text-sm text-muted-foreground">
            We&apos;ll personalise college suggestions based on your profile.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                value={form.fullName}
                onChange={(e) => patch({ fullName: e.target.value })}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => patch({ email: e.target.value })}
                placeholder="you@email.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => patch({ phone: e.target.value })}
                placeholder="+91 …"
              />
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4 animate-fade-in">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" /> Your interests
          </h2>
          <div className="space-y-2">
            <Label>Stream</Label>
            <Select value={form.stream} onValueChange={(v) => patch({ stream: v })}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a stream" />
              </SelectTrigger>
              <SelectContent>
                {LEAD_STREAMS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Course / program</Label>
              <Input
                value={form.courseInterest}
                onChange={(e) => patch({ courseInterest: e.target.value })}
                placeholder="e.g. B.Tech CSE, MBA"
              />
            </div>
            <div className="space-y-2">
              <Label>Study level</Label>
              <Select value={form.studyLevel} onValueChange={(v) => patch({ studyLevel: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_STUDY_LEVELS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-fade-in">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" /> Preferences
          </h2>
          <div className="space-y-2">
            <Label>Preferred cities (pick at least one)</Label>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 border rounded-xl">
              {allCities.slice(0, 40).map((city) => (
                <label
                  key={city}
                  className="inline-flex items-center gap-2 text-sm px-2 py-1 rounded-lg border cursor-pointer hover:bg-secondary"
                >
                  <Checkbox
                    checked={form.preferredCities.includes(city)}
                    onCheckedChange={() => toggleCity(city)}
                  />
                  {city}
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Max fees per year (₹)</Label>
              <Input
                type="number"
                min={0}
                step={50000}
                value={form.maxFeesPerYear}
                onChange={(e) => patch({ maxFeesPerYear: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-2">
              <Label>College type</Label>
              <Select value={form.collegeType} onValueChange={(v) => patch({ collegeType: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_COLLEGE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>When do you plan to join?</Label>
              <Select value={form.timeline} onValueChange={(v) => patch({ timeline: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Timeline" />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_TIMELINES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Anything else? (optional)</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => patch({ notes: e.target.value })}
                rows={3}
                placeholder="Scholarships, exams, location constraints…"
              />
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 animate-fade-in">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Smart matches for you
          </h2>
          <p className="text-sm text-muted-foreground">
            Based on your stream, cities, budget, and college type — ranked by fit score.
          </p>
          {isLoading ? (
            <div className="flex items-center gap-2 text-muted-foreground py-8">
              <Loader2 className="h-5 w-5 animate-spin" /> Finding colleges…
            </div>
          ) : matches.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6">
              No strong matches yet. Try widening your city or budget preferences.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {matches.slice(0, 6).map((m, i) => (
                <CollegeCard key={m.college.id} college={m.college} index={i} />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex justify-between mt-8 pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        {step < 3 ? (
          <Button
            type="button"
            className="rounded-full"
            disabled={!canNext()}
            onClick={() => setStep((s) => s + 1)}
          >
            Next <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        ) : (
          <Button
            type="button"
            className="rounded-full"
            disabled={submitting}
            onClick={() => void submitLead()}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving…
              </>
            ) : (
              "Submit & save my lead"
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
