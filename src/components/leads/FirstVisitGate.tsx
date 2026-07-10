import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useLocation } from "@tanstack/react-router";
import { useAuth } from "@clerk/react";
import { z } from "zod";
import { toast } from "sonner";
import { GraduationCap, Loader2, Sparkles } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useColleges } from "@/hooks/useColleges";
import { getColleges } from "@/lib/colleges.functions";
import { CollegeSearchPicker } from "@/components/leads/CollegeSearchPicker";
import {
  buildFirstVisitLeadPayload,
  leadEmailSchema,
  leadNameSchema,
  leadPhoneSchema,
  submitStudentLead,
} from "@/lib/leads";
import { hasCompletedFirstVisit, markFirstVisitCompleted } from "@/lib/first-visit";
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

const firstVisitSchema = z.object({
  name: leadNameSchema,
  email: leadEmailSchema,
  phone: leadPhoneSchema,
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  collegeId: z.string().min(1, "Select a college"),
  course: z.string().trim().min(1, "Course is required").max(120),
  message: z.string().trim().max(2000).optional(),
});

const SKIP_PREFIXES = ["/admin", "/sign-in", "/sign-up", "/sso-callback"];

export function FirstVisitGate() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { colleges, isLoading: collegesLoading, error: collegesError } = useColleges();

  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [course, setCourse] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof z.infer<typeof firstVisitSchema>, string>>>(
    {},
  );
  const [submitting, setSubmitting] = useState(false);

  const sortedColleges = useMemo(
    () => [...colleges].sort((a, b) => a.name.localeCompare(b.name)),
    [colleges],
  );

  const selectedCollege = useMemo(
    () => sortedColleges.find((c) => c.id === collegeId),
    [sortedColleges, collegeId],
  );

  const courseOptions = selectedCollege?.courses ?? [];

  const shouldSkipRoute = SKIP_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  useEffect(() => {
    if (shouldSkipRoute) {
      setOpen(false);
      setReady(true);
      return;
    }
    const show = !hasCompletedFirstVisit();
    setOpen(show);
    setReady(true);
    if (show) {
      void queryClient.prefetchQuery({ queryKey: ["colleges-supabase"], queryFn: getColleges });
    }
  }, [shouldSkipRoute, pathname, queryClient]);

  useEffect(() => {
    if (!user) return;
    if (!name && user.fullName) setName(user.fullName);
    if (!email && user.primaryEmailAddress?.emailAddress) {
      setEmail(user.primaryEmailAddress.emailAddress);
    }
    if (!phone && user.primaryPhoneNumber?.phoneNumber) {
      setPhone(user.primaryPhoneNumber.phoneNumber);
    }
  }, [user, name, email, phone]);

  const onCollegeChange = (id: string) => {
    setCollegeId(id);
    const college = sortedColleges.find((c) => c.id === id);
    if (college) {
      setCity(college.city);
      setState(college.state);
      setCourse(college.courses[0] ?? "");
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = firstVisitSchema.safeParse({
      name,
      email,
      phone,
      city,
      state,
      collegeId,
      course,
      message: message || undefined,
    });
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

    const college = sortedColleges.find((c) => c.id === result.data.collegeId);
    if (!college) {
      toast.error("Selected college not found");
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitStudentLead(
        buildFirstVisitLeadPayload({
          fullName: result.data.name,
          email: result.data.email,
          phone: result.data.phone,
          city: result.data.city,
          state: result.data.state,
          collegeId: college.id,
          collegeName: college.name,
          course: result.data.course,
          message: result.data.message,
          clerkUserId: user?.id,
        }),
      );
      markFirstVisitCompleted();
      setOpen(false);
      toast.success("Welcome to CampusBandhu!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save your details");
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready || !open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-visit-title"
    >
      <div className="w-full max-w-lg max-h-[min(92vh,820px)] overflow-y-auto rounded-2xl border bg-background shadow-2xl">
        <div className="bg-gradient-primary px-6 py-5 text-primary-foreground">
          <div className="flex items-center gap-2 text-sm font-medium opacity-90">
            <Sparkles className="h-4 w-4" />
            Welcome to CampusBandhu
          </div>
          <h2 id="first-visit-title" className="mt-1 text-xl font-extrabold tracking-tight">
            Tell us about yourself
          </h2>
          <p className="mt-1 text-sm opacity-90">
            One quick form so we can personalise your college search. You only see this once.
          </p>
        </div>

        <form onSubmit={(e) => void submit(e)} className="p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="fv-name">Full name</Label>
              <Input
                id="fv-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fv-email">Email</Label>
              <Input
                id="fv-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fv-phone">Phone number</Label>
              <Input
                id="fv-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                autoComplete="tel"
              />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="fv-college">College</Label>
              <CollegeSearchPicker
                id="fv-college"
                colleges={sortedColleges}
                value={collegeId}
                onValueChange={onCollegeChange}
                disabled={collegesLoading}
                loading={collegesLoading}
              />
              {collegesError && (
                <p className="text-xs text-destructive">{collegesError}</p>
              )}
              {!collegesLoading && !collegesError && sortedColleges.length === 0 && (
                <p className="text-xs text-destructive">
                  No colleges in database. Ask admin to import colleges.
                </p>
              )}
              {errors.collegeId && <p className="text-xs text-destructive">{errors.collegeId}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fv-city">City</Label>
              <Input
                id="fv-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
              />
              {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fv-state">State</Label>
              <Input
                id="fv-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="State"
              />
              {errors.state && <p className="text-xs text-destructive">{errors.state}</p>}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="fv-course">Course</Label>
              {courseOptions.length > 0 ? (
                <Select value={course} onValueChange={setCourse}>
                  <SelectTrigger id="fv-course">
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent className="z-[200] max-h-64">
                    {courseOptions.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id="fv-course"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="e.g. B.Tech, MBA"
                />
              )}
              {errors.course && <p className="text-xs text-destructive">{errors.course}</p>}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="fv-message">Message (optional)</Label>
              <Textarea
                id="fv-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Anything else we should know?"
                rows={3}
              />
            </div>
          </div>

          <Button type="submit" className="w-full rounded-full" disabled={submitting || collegesLoading}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <GraduationCap className="h-4 w-4 mr-2" />
                Continue to CampusBandhu
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
