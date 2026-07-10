import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { SignUp, useAuth } from "@clerk/react";
import { ClerkAuthPanel } from "@/components/ClerkAuthPanel";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CLERK_AFTER_AUTH_URL, CLERK_SIGN_IN_URL, CLERK_SIGN_UP_URL } from "@/lib/clerk-auth";

export const Route = createFileRoute("/sign-up/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Sign up — CampusBandhu" },
      { name: "description", content: "Create your CampusBandhu account." },
    ],
  }),
  component: SignUpPage,
});

export function SignUpPage() {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return <Navigate to={CLERK_AFTER_AUTH_URL} replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col items-center">
        <div className="w-full max-w-md text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight">Create your account</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Already have an account?{" "}
            <Link to={CLERK_SIGN_IN_URL} className="font-semibold text-primary story-link">
              Sign in
            </Link>
          </p>
        </div>
        <div className="w-full max-w-[28rem] min-h-[380px] flex justify-center [&_.cl-root]:mx-auto">
          <ClerkAuthPanel mode="sign-up">
            <SignUp
              routing="path"
              path={CLERK_SIGN_UP_URL}
              signInUrl={CLERK_SIGN_IN_URL}
              fallbackRedirectUrl={CLERK_AFTER_AUTH_URL}
              forceRedirectUrl={CLERK_AFTER_AUTH_URL}
            />
          </ClerkAuthPanel>
        </div>
      </main>
      <Footer />
    </div>
  );
}
