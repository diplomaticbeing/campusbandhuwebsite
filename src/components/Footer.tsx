import { Link } from "@tanstack/react-router";
import { CLERK_SIGN_IN_URL, CLERK_SIGN_UP_URL } from "@/lib/clerk-auth";
import { Instagram, Twitter, Linkedin } from "lucide-react";
export function Footer() {
  return (
    <footer className="mt-24 border-t border-border/60 bg-gradient-soft">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14 grid gap-10 md:grid-cols-5">
        <div className="md:col-span-2">
          <Link to="/" className="block w-fit" aria-label="CampusBandhu home">
            <img
              src="/campusbandhu-icon.png"
              alt="CampusBandhu"
              width={56}
              height={56}
              className="h-12 w-12 sm:h-14 sm:w-14 object-contain"
            />
          </Link>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Helping every student discover the right college with confidence — compare,
            connect, and choose without the chaos.
          </p>
          <div className="flex gap-3 mt-5">
            {[Instagram, Twitter, Linkedin].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="h-9 w-9 grid place-items-center rounded-full border border-border hover:bg-foreground hover:text-background transition-all hover:-translate-y-0.5"
                aria-label="social"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Discover</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/colleges" search={{ q: "", city: "", course: "", maxFees: 1500000 }} className="hover:text-foreground story-link">All Colleges</Link></li>
            <li><Link to="/courses" className="hover:text-foreground story-link">Courses</Link></li>
            <li><Link to="/scholarships" className="hover:text-foreground story-link">Scholarships</Link></li>
            <li><Link to="/blog" className="hover:text-foreground story-link">Blog</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Tools</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to={CLERK_SIGN_IN_URL} className="hover:text-foreground story-link">
                Sign in
              </Link>
            </li>
            <li>
              <Link to={CLERK_SIGN_UP_URL} className="hover:text-foreground story-link">
                Sign up
              </Link>
            </li>
            <li><Link to="/compare" className="hover:text-foreground story-link">Compare</Link></li>
            <li><Link to="/shortlist" className="hover:text-foreground story-link">Shortlist</Link></li>
            <li><Link to="/about" className="hover:text-foreground story-link">About</Link></li>
            <li><Link to="/contact" className="hover:text-foreground story-link">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Top Cities</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {["Mumbai", "Delhi", "Bengaluru", "Chennai"].map((c) => (
              <li key={c}>
                <Link
                  to="/colleges"
                  search={{ city: c, course: "", q: "", maxFees: 1500000 }}
                  className="hover:text-foreground story-link"
                >
                  Colleges in {c}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} CampusBandhu. Built by{" "}
        <a
          href="https://beingdiplomatic.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground hover:text-primary story-link"
        >
          BeingDiplomatic
        </a>
      </div>
    </footer>
  );
}
