import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { College } from "@/data/colleges";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  colleges: College[];
  value: string;
  onValueChange: (collegeId: string) => void;
  disabled?: boolean;
  loading?: boolean;
  id?: string;
};

/** Searchable college list — works inside modals (no Radix Select z-index issues). */
export function CollegeSearchPicker({
  colleges,
  value,
  onValueChange,
  disabled,
  loading,
  id = "college-search",
}: Props) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const selected = useMemo(
    () => colleges.find((c) => c.id === value),
    [colleges, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...colleges].sort((a, b) => a.name.localeCompare(b.name));
    if (!q) return sorted;
    return sorted.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q),
    );
  }, [colleges, query]);

  const showList = focused && !disabled && !loading;

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <Input
          id={id}
          value={focused ? query : selected ? `${selected.name} — ${selected.city}` : query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            setFocused(true);
            if (selected) setQuery("");
          }}
          onBlur={() => {
            window.setTimeout(() => setFocused(false), 150);
          }}
          placeholder={loading ? "Loading colleges…" : "Search colleges by name or city"}
          disabled={disabled || loading}
          autoComplete="off"
          className="pl-9"
        />
      </div>

      {selected && !focused && (
        <p className="text-xs text-muted-foreground">
          Selected: <span className="text-foreground font-medium">{selected.name}</span>
        </p>
      )}

      {showList && (
        <ul
          className="max-h-48 overflow-y-auto rounded-lg border bg-popover shadow-md divide-y"
          role="listbox"
          aria-label="Colleges"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-4 text-sm text-muted-foreground text-center">No colleges found</li>
          ) : (
            filtered.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={c.id === value}
                  className={cn(
                    "w-full px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent",
                    c.id === value && "bg-accent/60 font-medium",
                  )}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onValueChange(c.id);
                    setQuery("");
                    setFocused(false);
                  }}
                >
                  <span className="block font-medium leading-snug">{c.name}</span>
                  <span className="block text-xs text-muted-foreground mt-0.5">
                    {c.city}, {c.state}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}

      {!loading && colleges.length > 0 && focused && (
        <p className="text-xs text-muted-foreground">{filtered.length} colleges shown</p>
      )}
    </div>
  );
}
