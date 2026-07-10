import { Link } from "@tanstack/react-router";
import { useAuth } from "@clerk/react";
import { Shield, Loader2 } from "lucide-react";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { CLERK_SIGN_IN_URL } from "@/lib/clerk-auth";
import { Button } from "@/components/ui/button";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { isLoaded, isAdmin, email } = useIsAdmin();

  if (!authLoaded || !isLoaded) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" /> Checking access…
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center space-y-4">
        <Shield className="h-10 w-10 mx-auto text-primary" />
        <h1 className="text-xl font-bold">Admin sign-in required</h1>
        <p className="text-sm text-muted-foreground">
          Sign in with an admin account to manage colleges and leads.
        </p>
        <Button className="rounded-full" asChild>
          <Link to={CLERK_SIGN_IN_URL}>Sign in</Link>
        </Button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center space-y-3">
        <Shield className="h-10 w-10 mx-auto text-coral" />
        <h1 className="text-xl font-bold">Access denied</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as <span className="font-medium text-foreground">{email}</span>. This Clerk
          account is not on the admin allowlist. Ask an owner to add your{" "}
          <code className="text-xs">clerk_user_id</code> to the{" "}
          <code className="text-xs">admin_users</code> table in Supabase, or to{" "}
          <code className="text-xs">ADMIN_CLERK_USER_IDS</code> /{" "}
          <code className="text-xs">ADMIN_EMAILS</code> in the server environment.
        </p>
        <Button variant="outline" className="rounded-full" asChild>
          <Link to="/">Go home</Link>
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
