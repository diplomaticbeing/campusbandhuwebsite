import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, Heart, GitCompareArrows, Shield } from "lucide-react";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { UserButton, useAuth } from "@clerk/react";
import { useCompare } from "@/hooks/useShortlist";
import { useAuthenticatedShortlist } from "@/hooks/useAuthenticatedShortlist";
import { Button } from "@/components/ui/button";
import { CLERK_SIGN_IN_URL, CLERK_SIGN_UP_URL } from "@/lib/clerk-auth";

const links = [
  { to: "/", label: "Home" },
  { to: "/colleges", label: "Explore" },
  { to: "/courses", label: "Courses" },
  { to: "/scholarships", label: "Scholarships" },
  { to: "/blog", label: "Blog" },
  { to: "/about", label: "About" },
] as const;

function AuthControls({ layout }: { layout: "desktop" | "mobile" }) {
  const { isLoaded, isSignedIn } = useAuth();
  const isMobile = layout === "mobile";
  const gap = isMobile ? "flex-row items-center justify-end" : "flex-row items-center gap-2";

  if (isLoaded && isSignedIn) {
    return (
      <div className={`flex ${gap}`}>
        <div className={isMobile ? "flex justify-center py-1" : "flex items-center"}>
          <UserButton />
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${gap}`}>
      <div className={isMobile ? "flex items-center gap-1.5" : "flex items-center gap-2 shrink-0"}>
        <Button
          type="button"
          size={isMobile ? "sm" : "default"}
          aria-label="Sign in"
          className={
            isMobile
              ? "rounded-full bg-foreground text-background font-semibold hover:bg-primary px-3.5 shadow-soft"
              : "rounded-full bg-foreground text-background font-semibold hover:bg-primary px-4 shadow-soft"
          }
          asChild
        >
          <Link to={CLERK_SIGN_IN_URL}>Login</Link>
        </Button>
        {!isMobile && (
          <Button
            type="button"
            variant="outline"
            className="rounded-full border-border font-semibold px-4 shadow-soft hover:bg-secondary"
            asChild
          >
            <Link to={CLERK_SIGN_UP_URL}>Sign up</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

function MobileAuthLinks({ onNavigate }: { onNavigate: () => void }) {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return (
      <div className="flex justify-center py-1">
        <UserButton />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        className="w-full rounded-full bg-foreground text-background font-semibold hover:bg-primary shadow-soft"
        asChild
      >
        <Link to={CLERK_SIGN_IN_URL} onClick={onNavigate}>
          Login
        </Link>
      </Button>
      <Button
        type="button"
        variant="outline"
        className="w-full rounded-full font-semibold border-border shadow-soft"
        asChild
      >
        <Link to={CLERK_SIGN_UP_URL} onClick={onNavigate}>
          Sign up
        </Link>
      </Button>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { ids: shortlist } = useAuthenticatedShortlist();
  const { ids: compare } = useCompare();
  const { isAdmin, isLoaded: adminCheckLoaded, isSignedIn } = useIsAdmin();
  const showAdminLink = adminCheckLoaded && isSignedIn && isAdmin;

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center gap-3 sm:gap-4">
        <Link to="/" className="flex items-center gap-2 group shrink-0 min-w-0">
          <img
            src="/campusbandhu-icon.png"
            alt=""
            width={40}
            height={40}
            className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 object-contain transition-transform group-hover:scale-105"
            aria-hidden
          />
          <span className="font-bold text-lg tracking-tight">
            Campus<span className="text-gradient">Bandhu</span>
          </span>
        </Link>

        <nav className="hidden lg:flex flex-1 justify-center items-center gap-1 min-w-0 px-2">
          {links.map((l) => {
            const active = l.to === "/" ? pathname === "/" : pathname.startsWith(l.to);
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`relative px-3.5 py-2 text-sm font-medium rounded-full transition-all shrink-0 ${
                  active
                    ? "text-primary-foreground bg-gradient-primary shadow-soft"
                    : "text-foreground/70 hover:text-foreground hover:bg-secondary"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <div className="flex md:hidden items-center gap-2">
            <AuthControls layout="mobile" />
          </div>

          <div className="hidden md:flex items-center gap-2">
            <Link
              to="/compare"
              className="relative h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-all hover:-translate-y-0.5"
              aria-label="Compare"
            >
              <GitCompareArrows className="h-4.5 w-4.5" />
              {compare.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 grid place-items-center rounded-full bg-coral text-coral-foreground text-[10px] font-bold animate-scale-in">
                  {compare.length}
                </span>
              )}
            </Link>
            <Link
              to="/shortlist"
              className="relative h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-all hover:-translate-y-0.5"
              aria-label="Shortlist"
            >
              <Heart className={`h-4.5 w-4.5 ${shortlist.length > 0 ? "fill-coral text-coral" : ""}`} />
              {shortlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 grid place-items-center rounded-full bg-gradient-primary text-primary-foreground text-[10px] font-bold animate-scale-in">
                  {shortlist.length}
                </span>
              )}
            </Link>
            {showAdminLink && (
              <Link
                to="/admin"
                className="h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-all hover:-translate-y-0.5 text-primary"
                aria-label="Admin"
                title="Admin panel"
              >
                <Shield className="h-4.5 w-4.5" />
              </Link>
            )}
            <AuthControls layout="desktop" />
          </div>

          <button
            aria-label="Toggle menu"
            className="md:hidden p-2 rounded-lg hover:bg-secondary shrink-0"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border/60 bg-background/95 backdrop-blur animate-fade-in">
          <nav className="container mx-auto px-4 py-3 flex flex-col gap-1">
            {[...links, { to: "/shortlist", label: "Shortlist" }, { to: "/compare", label: "Compare" }, { to: "/contact", label: "Contact" }].map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-secondary"
              >
                {l.label}
              </Link>
            ))}
            <div className="px-3 pt-3 mt-2 border-t border-border/60 flex flex-col gap-2">
              <MobileAuthLinks onNavigate={() => setOpen(false)} />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
