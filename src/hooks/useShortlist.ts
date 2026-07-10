import { useEffect, useState, useCallback } from "react";
import type { College } from "@/data/colleges";
import {
  LS_SHORTLIST,
  LS_RECENT,
  LS_COMPARE,
  normalizeCompareSlots,
  type CompareSlots,
} from "@/lib/profile-user-data";

export type { CompareSlots } from "@/lib/profile-user-data";

function read(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function write(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cq:storage", { detail: { key } }));
  }
}

const SYNC_ALL = "all";

export function useShortlist() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    setIds(read(LS_SHORTLIST));
    const onChange = (e: Event) => {
      const ce = e as CustomEvent<{ key: string }>;
      if (!ce.detail || ce.detail.key === LS_SHORTLIST || ce.detail.key === SYNC_ALL) setIds(read(LS_SHORTLIST));
    };
    window.addEventListener("cq:storage", onChange);
    window.addEventListener("storage", () => setIds(read(LS_SHORTLIST)));
    return () => window.removeEventListener("cq:storage", onChange);
  }, []);

  const toggle = useCallback((id: string) => {
    const cur = read(LS_SHORTLIST);
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    write(LS_SHORTLIST, next);
    setIds(next);
  }, []);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  return { ids, toggle, has };
}

export function pushRecent(id: string) {
  if (typeof window === "undefined") return;
  const cur = read(LS_RECENT).filter((x) => x !== id);
  cur.unshift(id);
  write(LS_RECENT, cur.slice(0, 8));
}

export function useRecent() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    setIds(read(LS_RECENT));
    const onChange = (e: Event) => {
      const ce = e as CustomEvent<{ key: string }>;
      if (!ce.detail || ce.detail.key === LS_RECENT || ce.detail.key === SYNC_ALL) setIds(read(LS_RECENT));
    };
    window.addEventListener("cq:storage", onChange);
    return () => window.removeEventListener("cq:storage", onChange);
  }, []);
  return ids;
}

const emptyCompareSlots = (): CompareSlots => [null, null, null];

function readCompareRaw(): unknown {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LS_COMPARE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readCompareSlots(): CompareSlots {
  return normalizeCompareSlots(readCompareRaw());
}

function writeCompareSlots(slots: CompareSlots) {
  try {
    localStorage.setItem(LS_COMPARE, JSON.stringify(slots));
  } catch {
    /* ignore */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cq:storage", { detail: { key: LS_COMPARE } }));
  }
}

/** Remove compare ids that no longer exist in the loaded directory (e.g. data refresh). */
export function pruneCompareIdsToColleges(colleges: College[]) {
  if (typeof window === "undefined" || colleges.length === 0) return;
  const allowed = new Set(colleges.map((c) => c.id));
  const cur = readCompareSlots();
  const next: CompareSlots = [
    cur[0] && allowed.has(cur[0]) ? cur[0] : null,
    cur[1] && allowed.has(cur[1]) ? cur[1] : null,
    cur[2] && allowed.has(cur[2]) ? cur[2] : null,
  ];
  if (next[0] !== cur[0] || next[1] !== cur[1] || next[2] !== cur[2]) writeCompareSlots(next);
}

export function useCompare() {
  const [slots, setSlots] = useState<CompareSlots>(emptyCompareSlots);

  useEffect(() => {
    const sync = () => setSlots(readCompareSlots());
    sync();
    const onCustom = (e: Event) => {
      const ce = e as CustomEvent<{ key?: string }>;
      if (
        ce.detail?.key !== undefined &&
        ce.detail.key !== LS_COMPARE &&
        ce.detail.key !== SYNC_ALL
      ) {
        return;
      }
      sync();
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === LS_COMPARE || e.key === null) sync();
    };
    window.addEventListener("cq:storage", onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("cq:storage", onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const ids = [slots[0], slots[1], slots[2]].filter((x): x is string => x != null);

  const setSlot = useCallback((index: 0 | 1 | 2, id: string | null) => {
    const cur = readCompareSlots();
    const next: CompareSlots = [...cur] as CompareSlots;
    if (id) {
      for (let i = 0; i < 3; i++) {
        if (i !== index && next[i] === id) next[i] = null;
      }
    }
    next[index] = id;
    writeCompareSlots(next);
    setSlots(next);
  }, []);

  const clearSlot = useCallback(
    (index: 0 | 1 | 2) => {
      setSlot(index, null);
    },
    [setSlot],
  );

  const toggle = useCallback((id: string) => {
    const cur = readCompareSlots();
    const at = cur.findIndex((x) => x === id);
    if (at >= 0) {
      const next: CompareSlots = [...cur] as CompareSlots;
      next[at as 0 | 1 | 2] = null;
      writeCompareSlots(next);
      setSlots(next);
      return;
    }
    const firstEmpty = cur.findIndex((x) => x == null);
    if (firstEmpty === -1) {
      const next: CompareSlots = [cur[1], cur[2], id];
      writeCompareSlots(next);
      setSlots(next);
    } else {
      const next: CompareSlots = [...cur] as CompareSlots;
      next[firstEmpty as 0 | 1 | 2] = id;
      writeCompareSlots(next);
      setSlots(next);
    }
  }, []);

  const clear = useCallback(() => {
    writeCompareSlots(emptyCompareSlots());
    setSlots(emptyCompareSlots());
  }, []);

  const has = useCallback((id: string) => slots[0] === id || slots[1] === id || slots[2] === id, [slots]);

  return { slots, ids, setSlot, clearSlot, toggle, has, clear };
}
