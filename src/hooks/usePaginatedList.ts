import { useEffect, useMemo, useState } from "react";

export function formatPageRange(page: number, perPage: number, total: number): string {
  if (total === 0) return "0 results";
  const start = (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, total);
  return `${start}–${end} of ${total}`;
}

/** Client-side pagination with auto-reset when filters change. */
export function usePaginatedList<T>(
  items: T[],
  perPage: number,
  resetDeps: readonly unknown[] = [],
) {
  const [page, setPage] = useState(1);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems, perPage, ...resetDeps]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paged = useMemo(() => {
    const start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  }, [items, page, perPage]);

  return {
    page,
    setPage,
    totalPages,
    paged,
    totalItems,
    perPage,
    rangeLabel: formatPageRange(page, perPage, totalItems),
  };
}
