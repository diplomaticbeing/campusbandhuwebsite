import { formatPageRange } from "@/hooks/usePaginatedList";
import { cn } from "@/lib/utils";

type Props = {
  page: number;
  perPage: number;
  total: number;
  className?: string;
  prefix?: string;
};

export function PageRangeLabel({ page, perPage, total, className, prefix = "Showing" }: Props) {
  if (total === 0) return null;
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      {prefix}{" "}
      <span className="font-semibold text-foreground">{formatPageRange(page, perPage, total)}</span>
    </p>
  );
}
