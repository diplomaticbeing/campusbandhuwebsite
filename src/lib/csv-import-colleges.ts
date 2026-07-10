import type { College } from "@/data/colleges";
import { slugifyCollegeId } from "@/lib/college-slug";
import { parseCsv, splitListField } from "@/lib/csv-utils";

const COLLEGE_TYPES = new Set(["Public", "Private", "Deemed"]);
const ACCENTS = new Set(["primary", "coral", "mint", "amber"]);

const REQUIRED_HEADERS = ["name", "city", "state", "type"];

export const COLLEGE_CSV_TEMPLATE = `id,name,city,state,type,rating,ranking,established,feesPerYear,courses,tags,about,placement_avgPackage,placement_highestPackage,placement_placementRate,placement_topRecruiters,contact_address,contact_phone,contact_email,contact_website,accent,coverImageUrl,galleryImageUrls
iit-delhi,Indian Institute of Technology Delhi,New Delhi,Delhi,Public,4.8,2,1961,250000,B.Tech|M.Tech|PhD,Engineering|IIT,Leading IIT in the capital region.,18,45,92,Google|Microsoft|Amazon,Main Campus IIT Delhi,+91 11 2659 7135,admissions@iitd.ac.in,iitd.ac.in,primary,,
`;

export type CsvRowError = { row: number; message: string };

export type CollegeCsvParseResult = {
  colleges: College[];
  errors: CsvRowError[];
};

function num(row: Record<string, string>, key: string, fallback: number): number {
  const raw = row[key]?.trim();
  if (!raw) return fallback;
  const n = Number(raw);
  if (Number.isNaN(n)) throw new Error(`${key} must be a number`);
  return n;
}

function rowToCollege(row: Record<string, string>): College {
  for (const h of REQUIRED_HEADERS) {
    if (!row[h]?.trim()) throw new Error(`Missing required column "${h}"`);
  }

  const type = row.type.trim() as College["type"];
  if (!COLLEGE_TYPES.has(type)) {
    throw new Error(`type must be Public, Private, or Deemed`);
  }

  const accent = (row.accent?.trim() || "primary") as College["accent"];
  if (!ACCENTS.has(accent)) {
    throw new Error(`accent must be primary, coral, mint, or amber`);
  }

  const name = row.name.trim();
  const id = row.id?.trim() || slugifyCollegeId(name);
  if (!id) throw new Error(`Could not derive id from name`);

  const gallery = splitListField(row.galleryimageurls ?? row.gallery_image_urls ?? "");

  return {
    id,
    name,
    city: row.city.trim(),
    state: row.state.trim(),
    type,
    rating: num(row, "rating", 4),
    ranking: num(row, "ranking", 100),
    established: num(row, "established", 2000),
    feesPerYear: num(row, "feesperyear", 0),
    courses: splitListField(row.courses ?? "") || ["B.Tech"],
    tags: splitListField(row.tags ?? ""),
    about: row.about?.trim() || "",
    placement: {
      avgPackage: num(row, "placement_avgpackage", 0),
      highestPackage: num(row, "placement_highestpackage", 0),
      placementRate: num(row, "placement_placementrate", 0),
      topRecruiters: splitListField(row.placement_toprecruiters ?? ""),
    },
    contact: {
      address: row.contact_address?.trim() || "",
      phone: row.contact_phone?.trim() || "",
      email: row.contact_email?.trim() || "",
      website: row.contact_website?.trim() || "",
    },
    accent,
    coverImageUrl: row.coverimageurl?.trim() || undefined,
    galleryImageUrls: gallery.length > 0 ? gallery : undefined,
  };
}

export function parseCollegesCsv(text: string): CollegeCsvParseResult {
  const { headers, rows } = parseCsv(text);
  const errors: CsvRowError[] = [];
  const colleges: College[] = [];

  if (rows.length === 0) {
    return { colleges: [], errors: [{ row: 0, message: "CSV has no data rows" }] };
  }

  const missing = REQUIRED_HEADERS.filter((h) => !headers.includes(h));
  if (missing.length > 0) {
    return {
      colleges: [],
      errors: [{ row: 0, message: `Missing header columns: ${missing.join(", ")}` }],
    };
  }

  rows.forEach((row, i) => {
    const rowNum = i + 2;
    try {
      colleges.push(rowToCollege(row));
    } catch (e) {
      errors.push({
        row: rowNum,
        message: e instanceof Error ? e.message : String(e),
      });
    }
  });

  return { colleges, errors };
}
