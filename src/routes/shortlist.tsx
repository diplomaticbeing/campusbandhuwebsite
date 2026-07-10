import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, ArrowRight, LogIn } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CollegeCard } from "@/components/CollegeCard";
import { Button } from "@/components/ui/button";
import type { College } from "@/data/colleges";
import { useColleges } from "@/hooks/useColleges";
import { useRecent } from "@/hooks/useShortlist";
import { useAuthenticatedShortlist } from "@/hooks/useAuthenticatedShortlist";
import { CLERK_SIGN_IN_URL, CLERK_SIGN_UP_URL } from "@/lib/clerk-auth";
import { CompactPagination } from "@/components/CompactPagination";
import { PageRangeLabel } from "@/components/PageRangeLabel";
import { usePaginatedList } from "@/hooks/usePaginatedList";

const SHORTLIST_PER_PAGE = 9;

export const Route = createFileRoute("/shortlist")({
  head: () => ({
    meta: [
      { title: "My Shortlist — CampusBandhu" },
      { name: "description", content: "Your saved colleges and recently viewed picks, in one place." },
    ],
  }),
  component: ShortlistPage,
});

function ShortlistPage() {
  const { ids, isSignedIn, isLoaded } = useAuthenticatedShortlist();
  const recentIds = useRecent();
  const { colleges } = useColleges();
  const saved = ids.map((id) => colleges.find((c) => c.id === id)).filter(Boolean) as College[];
  const recent = recentIds.map((id) => colleges.find((c) => c.id === id)).filter(Boolean) as College[];

  const savedPagination = usePaginatedList(saved, SHORTLIST_PER_PAGE, [ids.join(",")]);
  const recentPagination = usePaginatedList(recent, SHORTLIST_PER_PAGE, [recentIds.join(",")]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <section className="bg-gradient-soft border-b border-border/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold animate-fade-in">
            <Heart className="h-3.5 w-3.5 fill-coral text-coral" /> Personal
          </div>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight animate-fade-in-up">
            Your <span className="text-gradient">shortlist</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            {isSignedIn ? `${saved.length} saved` : "Sign in to save colleges"} · {recent.length}{" "}
            recently viewed
          </p>
          {isSignedIn && (
            <p className="text-xs text-muted-foreground mt-2 max-w-lg">
              Saved colleges sync to your account and load again when you sign back in.
            </p>
          )}
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <div>
          <h2 className="text-xl font-bold mb-5">Saved colleges</h2>
          {!isLoaded ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : !isSignedIn ? (
            <div className="rounded-3xl border border-dashed border-border p-12 text-center max-w-lg mx-auto">
              <LogIn className="h-10 w-10 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-xl font-bold">Sign in to save colleges</h3>
              <p className="text-muted-foreground mt-1 text-sm">
                Your shortlist is tied to your account so it follows you on every device.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
                <Button className="rounded-full" asChild>
                  <Link to={CLERK_SIGN_IN_URL}>Sign in</Link>
                </Button>
                <Button variant="outline" className="rounded-full" asChild>
                  <Link to={CLERK_SIGN_UP_URL}>Create account</Link>
                </Button>
              </div>
            </div>
          ) : saved.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-12 text-center">
              <Heart className="h-10 w-10 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-xl font-bold">No saved colleges yet</h3>
              <p className="text-muted-foreground mt-1 text-sm">Tap the heart on any college to save it here.</p>
              <Link
                to="/colleges"
                search={{ q: "", city: "", course: "", maxFees: 1500000 }}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-soft hover:shadow-glow transition"
              >
                Browse Colleges <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <PageRangeLabel
                page={savedPagination.page}
                perPage={SHORTLIST_PER_PAGE}
                total={saved.length}
              />
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {savedPagination.paged.map((c, i) => (
                  <CollegeCard key={c.id} college={c} index={i} />
                ))}
              </div>
              <CompactPagination
                className="border-t-0 pt-2"
                page={savedPagination.page}
                totalPages={savedPagination.totalPages}
                onPageChange={savedPagination.setPage}
              />
            </>
          )}
        </div>

        {recent.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-5">Recently viewed</h2>
            <PageRangeLabel
              page={recentPagination.page}
              perPage={SHORTLIST_PER_PAGE}
              total={recent.length}
            />
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {recentPagination.paged.map((c, i) => (
                <CollegeCard key={c.id} college={c} index={i} />
              ))}
            </div>
            <CompactPagination
              className="border-t-0 pt-2"
              page={recentPagination.page}
              totalPages={recentPagination.totalPages}
              onPageChange={recentPagination.setPage}
            />
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}
