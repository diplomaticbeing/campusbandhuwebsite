export type College = {
  id: string;
  name: string;
  city: string;
  state: string;
  type: "Public" | "Private" | "Deemed";
  rating: number;
  ranking: number;
  established: number;
  feesPerYear: number; // INR
  courses: string[];
  tags: string[];
  about: string;
  placement: {
    avgPackage: number; // LPA
    highestPackage: number; // LPA
    placementRate: number; // %
    topRecruiters: string[];
  };
  contact: {
    address: string;
    phone: string;
    email: string;
    website: string;
  };
  accent: "primary" | "coral" | "mint" | "amber";
  /** Main image for cards and detail hero */
  coverImageUrl?: string;
  /** Extra photos on the college detail page */
  galleryImageUrls?: string[];
};

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values.map((s) => s.trim()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}

/** City and course filter options derived from loaded colleges */
export function filterOptionsFromColleges(colleges: College[]) {
  return {
    allCities: uniqueSorted(colleges.map((c) => c.city)),
    allCourses: uniqueSorted(colleges.flatMap((c) => c.courses)),
  };
}

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
