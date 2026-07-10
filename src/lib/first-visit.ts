export const FIRST_VISIT_STORAGE_KEY = "cq:first_visit_completed";

export function hasCompletedFirstVisit(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(FIRST_VISIT_STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}

export function markFirstVisitCompleted(): void {
  try {
    localStorage.setItem(FIRST_VISIT_STORAGE_KEY, "1");
  } catch {
    /* private mode */
  }
}
