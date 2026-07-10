/**
 * Canonical shape for `profiles.user_data` (Supabase) and localStorage bridge.
 * v1 fields map to cq:shortlist, cq:recent, cq:compare.
 */

export const LS_SHORTLIST = "cq:shortlist";
export const LS_RECENT = "cq:recent";
export const LS_COMPARE = "cq:compare";
export const LS_EXTRAS = "cq:extras";

/** `cq:storage` detail.key — refresh all listeners (e.g. after cloud hydrate). */
export const SYNC_ALL_EVENT_KEY = "all";

export type CompareSlots = [string | null, string | null, string | null];

export type UserAppDataV1 = {
  v: 1;
  shortlist_college_ids: string[];
  recent_college_ids: string[];
  compare_slots: CompareSlots;
  /** Reserved for future UI prefs (filters, notes, etc.) without a migration. */
  extras?: Record<string, unknown>;
};

export function defaultUserAppData(): UserAppDataV1 {
  return {
    v: 1,
    shortlist_college_ids: [],
    recent_college_ids: [],
    compare_slots: [null, null, null],
    extras: {},
  };
}

function emptyCompareSlots(): CompareSlots {
  return [null, null, null];
}

/** Normalize legacy `string[]` or fixed triple with nulls into three compare slots. */
export function normalizeCompareSlots(data: unknown): CompareSlots {
  if (!Array.isArray(data)) return emptyCompareSlots();
  if (
    data.length === 3 &&
    data.every((x) => x === null || (typeof x === "string" && x.length > 0))
  ) {
    return [data[0] || null, data[1] || null, data[2] || null];
  }
  const strings = data.filter((x): x is string => typeof x === "string" && x.length > 0).slice(0, 3);
  return [strings[0] ?? null, strings[1] ?? null, strings[2] ?? null];
}

function readStringArray(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function readExtrasLocal(): Record<string, unknown> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LS_EXTRAS);
    const parsed = raw ? JSON.parse(raw) : {};
    return isPlainObject(parsed) ? { ...parsed } : {};
  } catch {
    return {};
  }
}

function readCompareRaw(): unknown {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LS_COMPARE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Build v1 app data from current localStorage (same semantics as legacy hooks). */
export function readLocalUserAppData(): UserAppDataV1 {
  return {
    v: 1,
    shortlist_college_ids: readStringArray(LS_SHORTLIST),
    recent_college_ids: readStringArray(LS_RECENT),
    compare_slots: normalizeCompareSlots(readCompareRaw()),
    extras: readExtrasLocal(),
  };
}

function isPlainObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** Parse JSON from `profiles.user_data` column; invalid shapes fall back to defaults. */
export function parseUserAppData(json: unknown): UserAppDataV1 {
  const base = defaultUserAppData();
  if (!json || typeof json !== "object" || Array.isArray(json)) return base;
  const o = json as Record<string, unknown>;

  const shortlist = o.shortlist_college_ids;
  const recent = o.recent_college_ids;
  const compare = o.compare_slots;

  return {
    v: 1,
    shortlist_college_ids: Array.isArray(shortlist)
      ? shortlist.filter((x): x is string => typeof x === "string")
      : base.shortlist_college_ids,
    recent_college_ids: Array.isArray(recent)
      ? recent.filter((x): x is string => typeof x === "string")
      : base.recent_college_ids,
    compare_slots: normalizeCompareSlots(compare),
    extras: isPlainObject(o.extras) ? { ...o.extras } : {},
  };
}

/** Write all three keys and notify hooks once (avoids triple debounced cloud saves). */
export function writeLocalUserAppData(data: UserAppDataV1): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LS_SHORTLIST, JSON.stringify(data.shortlist_college_ids));
    localStorage.setItem(LS_RECENT, JSON.stringify(data.recent_college_ids));
    localStorage.setItem(LS_COMPARE, JSON.stringify(data.compare_slots));
    localStorage.setItem(LS_EXTRAS, JSON.stringify(data.extras ?? {}));
  } catch {
    /* quota / private mode */
  }
  window.dispatchEvent(new CustomEvent("cq:storage", { detail: { key: SYNC_ALL_EVENT_KEY } }));
}

/** Clear account-only shortlist from device (e.g. on sign-out). Compare stays local. */
export function clearLocalShortlistOnly(): void {
  const cur = readLocalUserAppData();
  writeLocalUserAppData({ ...cur, shortlist_college_ids: [] });
}

/** Shallow-merge keys into `extras` and persist locally (signed-in users sync via `SupabaseProfileSync`). */
export function mergeUserExtras(patch: Record<string, unknown>): void {
  const cur = readLocalUserAppData();
  writeLocalUserAppData({
    ...cur,
    extras: { ...(cur.extras ?? {}), ...patch },
  });
}

export function hasMeaningfulUserAppData(data: UserAppDataV1): boolean {
  if (data.shortlist_college_ids.length > 0 || data.recent_college_ids.length > 0) return true;
  if (data.compare_slots.some((x) => x != null && x.length > 0)) return true;
  return Object.keys(data.extras ?? {}).length > 0;
}

/** Merge server + device when both have content (union lists, server wins compare if both set). */
export function mergeUserAppData(remote: UserAppDataV1, local: UserAppDataV1): UserAppDataV1 {
  const shortlist = [...new Set([...remote.shortlist_college_ids, ...local.shortlist_college_ids])];
  const recent = [...new Set([...remote.recent_college_ids, ...local.recent_college_ids])].slice(0, 16);
  const remoteCompareEmpty = !remote.compare_slots.some((x) => x != null);
  const compare_slots = remoteCompareEmpty ? local.compare_slots : remote.compare_slots;
  const extras = { ...local.extras, ...remote.extras };
  return {
    v: 1,
    shortlist_college_ids: shortlist,
    recent_college_ids: recent,
    compare_slots,
    extras,
  };
}
