import type { College } from "@/data/colleges";
import type { Scholarship } from "@/data/extras";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";

export type CollegesResult = {
  colleges: College[];
  source: "supabase";
  error?: string;
};

export type ScholarshipsResult = {
  scholarships: Scholarship[];
  source: "supabase";
  error?: string;
};

const COLLEGE_TYPES = ["Public", "Private", "Deemed"] as const;
const COLLEGE_ACCENTS = ["primary", "coral", "mint", "amber"] as const;
const SCHOLARSHIP_LEVELS = ["UG", "PG", "Both"] as const;
const SCHOLARSHIP_CATEGORIES = ["Merit", "Need", "Minority", "Sports", "Women"] as const;

function parseCollegeRow(id: string, payload: unknown): College | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const p = payload as Partial<College>;
  if (typeof p.name !== "string" || !p.name.trim()) return null;

  const type = COLLEGE_TYPES.includes(p.type as (typeof COLLEGE_TYPES)[number])
    ? (p.type as College["type"])
    : "Private";
  const accent = COLLEGE_ACCENTS.includes(p.accent as (typeof COLLEGE_ACCENTS)[number])
    ? (p.accent as College["accent"])
    : "primary";

  return {
    id,
    name: p.name,
    city: p.city ?? "",
    state: p.state ?? "",
    type,
    rating: Number(p.rating) || 0,
    ranking: Number(p.ranking) || 0,
    established: Number(p.established) || 0,
    feesPerYear: Number(p.feesPerYear) || 0,
    courses: Array.isArray(p.courses)
      ? p.courses.filter((x): x is string => typeof x === "string")
      : [],
    tags: Array.isArray(p.tags) ? p.tags.filter((x): x is string => typeof x === "string") : [],
    about: p.about ?? "",
    placement: {
      avgPackage: Number(p.placement?.avgPackage) || 0,
      highestPackage: Number(p.placement?.highestPackage) || 0,
      placementRate: Number(p.placement?.placementRate) || 0,
      topRecruiters: Array.isArray(p.placement?.topRecruiters)
        ? p.placement.topRecruiters.filter((x): x is string => typeof x === "string")
        : [],
    },
    contact: {
      address: p.contact?.address ?? "",
      phone: p.contact?.phone ?? "",
      email: p.contact?.email ?? "",
      website: p.contact?.website ?? "",
    },
    accent,
    coverImageUrl:
      typeof p.coverImageUrl === "string" && p.coverImageUrl.trim()
        ? p.coverImageUrl.trim()
        : undefined,
    galleryImageUrls: Array.isArray(p.galleryImageUrls)
      ? p.galleryImageUrls.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
      : undefined,
  };
}

function parseScholarshipRow(id: string, payload: unknown): Scholarship | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const p = payload as Partial<Scholarship>;
  const title = typeof p.title === "string" ? p.title.trim() : "";
  if (!title) return null;

  const level = SCHOLARSHIP_LEVELS.includes(p.level as (typeof SCHOLARSHIP_LEVELS)[number])
    ? (p.level as Scholarship["level"])
    : "Both";
  const category = SCHOLARSHIP_CATEGORIES.includes(
    p.category as (typeof SCHOLARSHIP_CATEGORIES)[number],
  )
    ? (p.category as Scholarship["category"])
    : "Merit";

  return {
    id,
    title,
    provider: p.provider ?? "",
    amount: p.amount ?? "",
    level,
    category,
    deadline: p.deadline ?? "",
    eligibility: p.eligibility ?? "",
    coverImageUrl:
      typeof p.coverImageUrl === "string" && p.coverImageUrl.trim()
        ? p.coverImageUrl.trim()
        : undefined,
  };
}

/** Load all colleges from Supabase `public.colleges` (full JSON in `payload`). */
export async function fetchCollegesFromSupabase(): Promise<CollegesResult> {
  if (!isSupabaseConfigured) {
    return {
      colleges: [],
      source: "supabase",
      error: "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    };
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("colleges")
    .select("id, payload")
    .order("id", { ascending: true });

  if (error) {
    return {
      colleges: [],
      source: "supabase",
      error: error.message,
    };
  }

  const colleges = (data ?? [])
    .map((row) => parseCollegeRow(row.id, row.payload))
    .filter((c): c is College => c !== null);

  if (colleges.length === 0) {
    return {
      colleges: [],
      source: "supabase",
      error:
        "No colleges in Supabase yet. Run supabase/seed_directory_data.sql in the SQL Editor, or npm run seed:demo for sample rows.",
    };
  }

  return { colleges, source: "supabase" };
}

/** Load all scholarships from Supabase `public.scholarships` (full JSON in `payload`). */
export async function fetchScholarshipsFromSupabase(): Promise<ScholarshipsResult> {
  if (!isSupabaseConfigured) {
    return {
      scholarships: [],
      source: "supabase",
      error: "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    };
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("scholarships")
    .select("id, payload")
    .order("id", { ascending: true });

  if (error) {
    return {
      scholarships: [],
      source: "supabase",
      error: error.message,
    };
  }

  const scholarships = (data ?? [])
    .map((row) => parseScholarshipRow(row.id, row.payload))
    .filter((s): s is Scholarship => s !== null);

  if (scholarships.length === 0) {
    return {
      scholarships: [],
      source: "supabase",
      error:
        "No scholarships in Supabase yet. Run supabase/seed_directory_data.sql in the SQL Editor, or npm run seed:demo for sample rows.",
    };
  }

  return { scholarships, source: "supabase" };
}
