import type { College } from "@/data/colleges";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import { z } from "zod";

/** Lenient phone validation (India + international). */
export const leadPhoneSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .refine((v) => {
    const digits = v.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }, "Enter a valid phone number (at least 10 digits)");

export const leadEmailSchema = z.string().trim().email("Enter a valid email").max(120);
export const leadNameSchema = z.string().trim().min(2, "Name must be at least 2 characters").max(80);

export type LeadStatus = "new" | "contacted" | "qualified" | "closed";

export type LeadFormData = {
  fullName: string;
  email: string;
  phone: string;
  stream: string;
  courseInterest: string;
  studyLevel: string;
  preferredCities: string[];
  maxFeesPerYear: number;
  collegeType: string;
  timeline: string;
  notes: string;
};

export type StudentLeadRow = {
  id: string;
  created_at: string;
  updated_at: string;
  status: LeadStatus;
  full_name: string;
  email: string;
  phone: string | null;
  clerk_user_id: string | null;
  stream: string | null;
  course_interest: string | null;
  study_level: string | null;
  preferred_cities: string[];
  max_fees_per_year: number | null;
  college_type: string | null;
  timeline: string | null;
  notes: string | null;
  city: string | null;
  state: string | null;
  college_id: string | null;
  college_name: string | null;
  message: string | null;
  responses: Record<string, unknown>;
  matched_college_ids: string[];
  match_score: number;
  source: string;
};

export const LEAD_STREAMS = [
  "Engineering",
  "Management",
  "Medical",
  "Law",
  "Design",
  "Arts & Science",
  "Not sure yet",
] as const;

export const LEAD_STUDY_LEVELS = ["UG", "PG", "Diploma", "PhD"] as const;

export const LEAD_TIMELINES = [
  "This year",
  "Next year",
  "In 2+ years",
  "Just exploring",
] as const;

export const LEAD_COLLEGE_TYPES = ["Any", "Public", "Private", "Deemed"] as const;

/** Score and rank colleges by lead preferences (client-side smart filter). */
export function matchCollegesToLead(
  colleges: College[],
  lead: Pick<
    LeadFormData,
    "stream" | "courseInterest" | "preferredCities" | "maxFeesPerYear" | "collegeType"
  >,
  limit = 12,
): { college: College; score: number }[] {
  const cities = new Set(lead.preferredCities.map((c) => c.toLowerCase()));
  const courseNeedle = lead.courseInterest.trim().toLowerCase();
  const streamNeedle = lead.stream.trim().toLowerCase();

  const scored = colleges.map((college) => {
    let score = 0;
    if (lead.maxFeesPerYear > 0 && college.feesPerYear <= lead.maxFeesPerYear) score += 25;
    if (lead.collegeType !== "Any" && college.type === lead.collegeType) score += 20;
    if (cities.size > 0 && cities.has(college.city.toLowerCase())) score += 20;
    if (courseNeedle && college.courses.some((c) => c.toLowerCase().includes(courseNeedle))) {
      score += 25;
    }
    if (streamNeedle && streamNeedle !== "not sure yet") {
      const tagHit = college.tags.some((t) => t.toLowerCase().includes(streamNeedle.slice(0, 4)));
      const courseHit = college.courses.some((c) =>
        c.toLowerCase().includes(streamNeedle.slice(0, 4)),
      );
      if (tagHit || courseHit) score += 15;
    }
    score += Math.min(college.rating * 4, 20);
    return { college, score };
  });

  return scored
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export type StudentLeadInsert = ReturnType<typeof leadToInsertPayload>;

export async function submitStudentLead(payload: StudentLeadInsert): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error("Database is not configured. Add Supabase keys to .env.local and restart the app.");
  }
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("student_leads").insert(payload);
  if (error) throw new Error(error.message);
}

/** College detail page — “Request a callback”. */
export function buildCallbackLeadPayload(params: {
  fullName: string;
  email: string;
  phone: string;
  collegeId: string;
  collegeName: string;
  clerkUserId?: string | null;
}): StudentLeadInsert {
  return {
    full_name: params.fullName.trim(),
    email: params.email.trim().toLowerCase(),
    phone: params.phone.trim() || null,
    clerk_user_id: params.clerkUserId ?? null,
    stream: null,
    course_interest: null,
    study_level: null,
    preferred_cities: [],
    max_fees_per_year: null,
    college_type: null,
    timeline: null,
    notes: `Callback requested for ${params.collegeName}`,
    responses: {
      type: "college_callback",
      collegeId: params.collegeId,
      collegeName: params.collegeName,
    },
    matched_college_ids: [params.collegeId],
    match_score: 0,
    source: "college_callback",
    status: "new",
  };
}

/** First-visit welcome gate on homepage. */
export function buildFirstVisitLeadPayload(params: {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  collegeId: string;
  collegeName: string;
  course: string;
  message?: string;
  clerkUserId?: string | null;
}): StudentLeadInsert {
  const noteParts = [
    `City: ${params.city.trim()}`,
    `State: ${params.state.trim()}`,
    params.message?.trim() ? params.message.trim() : "",
  ].filter(Boolean);

  return {
    full_name: params.fullName.trim(),
    email: params.email.trim().toLowerCase(),
    phone: params.phone.trim() || null,
    clerk_user_id: params.clerkUserId ?? null,
    stream: null,
    course_interest: params.course.trim() || null,
    study_level: null,
    preferred_cities: params.city.trim() ? [params.city.trim()] : [],
    max_fees_per_year: null,
    college_type: null,
    timeline: null,
    city: params.city.trim() || null,
    state: params.state.trim() || null,
    college_id: params.collegeId,
    college_name: params.collegeName,
    message: params.message?.trim() || null,
    notes: noteParts.join("\n"),
    responses: {
      type: "first_visit",
      city: params.city.trim(),
      state: params.state.trim(),
      collegeId: params.collegeId,
      collegeName: params.collegeName,
      course: params.course.trim(),
      message: params.message?.trim() || "",
    },
    matched_college_ids: [params.collegeId],
    match_score: 0,
    source: "first_visit",
    status: "new",
  };
}

/** Contact page — general message. */
export function buildContactLeadPayload(params: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  clerkUserId?: string | null;
}): StudentLeadInsert {
  return {
    full_name: params.fullName.trim(),
    email: params.email.trim().toLowerCase(),
    phone: params.phone.trim() || null,
    clerk_user_id: params.clerkUserId ?? null,
    stream: null,
    course_interest: null,
    study_level: null,
    preferred_cities: [],
    max_fees_per_year: null,
    college_type: null,
    timeline: null,
    notes: [params.subject.trim(), params.message.trim()].filter(Boolean).join("\n\n"),
    message: params.message.trim() || null,
    responses: {
      type: "contact",
      subject: params.subject.trim(),
      message: params.message.trim(),
    },
    matched_college_ids: [],
    match_score: 0,
    source: "contact",
    status: "new",
  };
}

export function leadToInsertPayload(
  lead: LeadFormData,
  matchedIds: string[],
  matchScore: number,
  clerkUserId?: string | null,
) {
  return {
    full_name: lead.fullName.trim(),
    email: lead.email.trim().toLowerCase(),
    phone: lead.phone.trim() || null,
    clerk_user_id: clerkUserId ?? null,
    stream: lead.stream || null,
    course_interest: lead.courseInterest || null,
    study_level: lead.studyLevel || null,
    preferred_cities: lead.preferredCities,
    max_fees_per_year: lead.maxFeesPerYear > 0 ? lead.maxFeesPerYear : null,
    college_type: lead.collegeType === "Any" ? null : lead.collegeType,
    timeline: lead.timeline || null,
    notes: lead.notes.trim() || null,
    responses: lead as unknown as Record<string, unknown>,
    matched_college_ids: matchedIds,
    match_score: matchScore,
    source: "lead_capture",
    status: "new" as const,
  };
}
