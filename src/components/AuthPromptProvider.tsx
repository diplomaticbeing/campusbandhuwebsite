import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CLERK_SIGN_IN_URL, CLERK_SIGN_UP_URL } from "@/lib/clerk-auth";

type AuthPromptContextValue = {
  /** Opens sign-in dialog when not signed in. Returns true if already signed in. */
  requireSignIn: (message?: string) => boolean;
};

const AuthPromptContext = createContext<AuthPromptContextValue | null>(null);

export function AuthPromptProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("Sign in to save colleges to your shortlist.");

  const requireSignIn = useCallback((msg?: string) => {
    // Signed-in check is done by callers via useAuth; this only opens the dialog.
    setMessage(msg ?? "Sign in to save colleges to your shortlist.");
    setOpen(true);
    return false;
  }, []);

  const value = useMemo(() => ({ requireSignIn }), [requireSignIn]);

  return (
    <AuthPromptContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-coral fill-coral" />
              Sign in to save
            </DialogTitle>
            <DialogDescription>{message}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Button className="rounded-full flex-1" asChild>
              <Link to={CLERK_SIGN_IN_URL} onClick={() => setOpen(false)}>
                Sign in
              </Link>
            </Button>
            <Button variant="outline" className="rounded-full flex-1" asChild>
              <Link to={CLERK_SIGN_UP_URL} onClick={() => setOpen(false)}>
                Create account
              </Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AuthPromptContext.Provider>
  );
}

export function useAuthPrompt() {
  const ctx = useContext(AuthPromptContext);
  if (!ctx) {
    throw new Error("useAuthPrompt must be used within AuthPromptProvider");
  }
  return ctx;
}
