import { useEffect, useId, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
} from "lucide-react";
import { getPaginationRange } from "@/lib/pagination-range";
import { cn } from "@/lib/utils";

type Props = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
};

const iconBtn =
  "h-9 w-9 shrink-0 grid place-items-center rounded-full bg-secondary disabled:opacity-40 hover:bg-secondary/70 transition";

export function CompactPagination({ page, totalPages, onPageChange, className }: Props) {
  const jumpId = useId();
  const [jumpValue, setJumpValue] = useState(String(page));

  useEffect(() => {
    setJumpValue(String(page));
  }, [page]);

  if (totalPages <= 1) return null;

  const items = getPaginationRange(page, totalPages);
  const showJump = totalPages > 20;

  const commitJump = () => {
    const n = Number.parseInt(jumpValue, 10);
    if (!Number.isFinite(n)) {
      setJumpValue(String(page));
      return;
    }
    onPageChange(Math.min(totalPages, Math.max(1, n)));
  };

  return (
    <nav
      className={cn("flex flex-col gap-2 w-full border-t border-border p-3 mt-2", className)}
      aria-label="Pagination"
    >
      <div className="flex items-center justify-center gap-1 w-full min-w-0">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={page === 1}
          className={iconBtn}
          aria-label="First page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className={iconBtn}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1 min-w-0 max-w-[min(100%,14rem)] sm:max-w-[min(100%,20rem)] overflow-x-auto px-1 scrollbar-thin">
          {items.map((item, idx) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="h-9 w-8 shrink-0 grid place-items-center text-muted-foreground"
                aria-hidden
              >
                <MoreHorizontal className="h-4 w-4" />
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={page === item ? "page" : undefined}
                className={cn(
                  "h-9 min-w-9 shrink-0 px-2 rounded-full text-sm font-semibold transition",
                  page === item
                    ? "bg-gradient-primary text-primary-foreground shadow-soft"
                    : "bg-secondary hover:bg-secondary/70",
                )}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className={iconBtn}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={page === totalPages}
          className={iconBtn}
          aria-label="Last page"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground flex-wrap">
        <label htmlFor={jumpId} className="sr-only">
          Go to page
        </label>
        <span>Page</span>
        {showJump ? (
          <input
            id={jumpId}
            type="number"
            min={1}
            max={totalPages}
            value={jumpValue}
            onChange={(e) => setJumpValue(e.target.value)}
            onBlur={commitJump}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitJump();
              }
            }}
            className="w-14 h-8 rounded-lg border border-input bg-background px-2 text-center text-sm font-semibold text-foreground"
          />
        ) : (
          <span className="font-semibold text-foreground tabular-nums">{page}</span>
        )}
        <span>
          of <span className="font-semibold text-foreground tabular-nums">{totalPages}</span>
        </span>
      </div>
    </nav>
  );
}
