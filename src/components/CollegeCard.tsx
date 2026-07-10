import { memo } from "react";
import { Link } from "@tanstack/react-router";
import { Star, MapPin, IndianRupee, TrendingUp, ArrowUpRight, Heart, GitCompareArrows } from "lucide-react";
import type { College } from "@/data/colleges";
import { formatINR } from "@/data/colleges";
import { useCompare } from "@/hooks/useShortlist";
import { useAuthenticatedShortlist } from "@/hooks/useAuthenticatedShortlist";

const accentRing: Record<College["accent"], string> = {
  primary: "from-primary/20 to-primary-glow/20",
  coral: "from-coral/25 to-amber/20",
  mint: "from-mint/30 to-primary/15",
  amber: "from-amber/30 to-coral/20",
};

function CollegeCardInner({ college, index = 0 }: { college: College; index?: number }) {
  const { has: isSaved, toggle: toggleSave } = useAuthenticatedShortlist();
  const { has: isCompared, toggle: toggleCompare } = useCompare();
  const saved = isSaved(college.id);
  const compared = isCompared(college.id);
  const animate = index < 8;

  const stop = (fn: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };

  return (
    <div
      className={`group relative block rounded-3xl bg-card border border-border/60 hover-lift overflow-hidden ${animate ? "animate-fade-in-up" : ""}`}
      style={
        animate
          ? { animationDelay: `${Math.min(index, 8) * 40}ms`, animationFillMode: "backwards" }
          : undefined
      }
    >
      <div
        className={`absolute -top-20 -right-20 h-48 w-48 rounded-full bg-gradient-to-br ${accentRing[college.accent]} blur-2xl opacity-70 group-hover:opacity-100 transition-opacity ${index < 4 ? "animate-blob" : ""}`}
      />

      <div className="absolute top-3 right-3 z-20 flex gap-1.5">
        <button
          type="button"
          onClick={stop(() => toggleCompare(college.id))}
          aria-label="Compare"
          title={compared ? "Remove from compare" : "Add to compare"}
          className={`h-8 w-8 grid place-items-center rounded-full backdrop-blur transition-all hover:-translate-y-0.5 active:scale-90 ${compared ? "bg-gradient-primary text-primary-foreground shadow-soft" : "bg-background/80 hover:bg-background"}`}
        >
          <GitCompareArrows className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={stop(() => toggleSave(college.id))}
          aria-label="Save"
          title={saved ? "Remove from shortlist" : "Save to shortlist"}
          className={`h-8 w-8 grid place-items-center rounded-full backdrop-blur transition-all hover:-translate-y-0.5 active:scale-90 ${saved ? "bg-coral/15 text-coral" : "bg-background/80 hover:bg-background"}`}
        >
          <Heart className={`h-3.5 w-3.5 ${saved ? "fill-coral" : ""}`} />
        </button>
      </div>

      <Link
        to="/colleges/$collegeId"
        params={{ collegeId: college.id }}
        className="relative block rounded-3xl outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
      >
        {college.coverImageUrl ? (
          <div className="relative h-40 w-full overflow-hidden">
            <img
              src={college.coverImageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
          </div>
        ) : null}
        <div className="relative p-5">
          <div className="flex items-start justify-between gap-3 pr-20">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span className="px-2 py-0.5 rounded-full bg-secondary">#{college.ranking} Ranked</span>
                <span className="px-2 py-0.5 rounded-full bg-secondary">{college.type}</span>
              </div>
              <h3 className="mt-3 font-bold text-lg leading-snug group-hover:text-primary transition-colors">
                {college.name}
              </h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" /> {college.city}, {college.state}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber/20 text-amber-foreground text-xs font-bold">
              <Star className="h-3 w-3 fill-current" /> {college.rating}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {college.courses.slice(0, 3).map((c) => (
                <span key={c} className="text-xs px-2 py-1 rounded-md bg-accent text-accent-foreground">
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-secondary/60 p-3">
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <IndianRupee className="h-3 w-3" /> Fees / yr
              </p>
              <p className="font-bold mt-1">{formatINR(college.feesPerYear)}</p>
            </div>
            <div className="rounded-xl bg-secondary/60 p-3">
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3" /> Avg Pkg
              </p>
              <p className="font-bold mt-1">₹{college.placement.avgPackage} LPA</p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-sm font-semibold text-primary">View Details</span>
            <span className="h-9 w-9 grid place-items-center rounded-full bg-background text-foreground transition-transform group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}

export const CollegeCard = memo(CollegeCardInner);
