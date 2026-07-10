import type { Scholarship } from "@/data/extras";
import { parseCsv } from "@/lib/csv-utils";

const LEVELS = new Set(["UG", "PG", "Both"]);
const CATEGORIES = new Set(["Merit", "Need", "Minority", "Sports", "Women"]);

const REQUIRED_HEADERS = ["title", "provider", "amount", "level", "category", "deadline", "eligibility"];

export const SCHOLARSHIP_CSV_TEMPLATE = `id,title,provider,amount,level,category,deadline,eligibility,coverImageUrl
inspire-scholarship,INSPIRE Scholarship,Govt. of India (DST),₹80000 per year,UG,Merit,31 Dec 2026,Top 1% in 12th boards pursuing basic sciences.,
`;

export type CsvRowError = { row: number; message: string };

export type ScholarshipCsvParseResult = {
  scholarships: Scholarship[];
  errors: CsvRowError[];
};

function slugifyId(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function rowToScholarship(row: Record<string, string>): Scholarship {
  for (const h of REQUIRED_HEADERS) {
    if (!row[h]?.trim()) throw new Error(`Missing required column "${h}"`);
  }

  const level = row.level.trim() as Scholarship["level"];
  if (!LEVELS.has(level)) throw new Error(`level must be UG, PG, or Both`);

  const category = row.category.trim() as Scholarship["category"];
  if (!CATEGORIES.has(category)) {
    throw new Error(`category must be Merit, Need, Minority, Sports, or Women`);
  }

  const title = row.title.trim();
  const id = row.id?.trim() || slugifyId(title);
  if (!id) throw new Error(`Could not derive id from title`);

  return {
    id,
    title,
    provider: row.provider.trim(),
    amount: row.amount.trim(),
    level,
    category,
    deadline: row.deadline.trim(),
    eligibility: row.eligibility.trim(),
    coverImageUrl: row.coverimageurl?.trim() || undefined,
  };
}

export function parseScholarshipsCsv(text: string): ScholarshipCsvParseResult {
  const { headers, rows } = parseCsv(text);
  const errors: CsvRowError[] = [];
  const scholarships: Scholarship[] = [];

  if (rows.length === 0) {
    return { scholarships: [], errors: [{ row: 0, message: "CSV has no data rows" }] };
  }

  const missing = REQUIRED_HEADERS.filter((h) => !headers.includes(h));
  if (missing.length > 0) {
    return {
      scholarships: [],
      errors: [{ row: 0, message: `Missing header columns: ${missing.join(", ")}` }],
    };
  }

  rows.forEach((row, i) => {
    const rowNum = i + 2;
    try {
      scholarships.push(rowToScholarship(row));
    } catch (e) {
      errors.push({
        row: rowNum,
        message: e instanceof Error ? e.message : String(e),
      });
    }
  });

  return { scholarships, errors };
}
