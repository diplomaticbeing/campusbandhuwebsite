import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { SignIn, useAuth } from "@clerk/react";
import { ClerkAuthPanel } from "@/components/ClerkAuthPanel";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CLERK_AFTER_AUTH_URL, CLERK_SIGN_IN_URL, CLERK_SIGN_UP_URL } from "@/lib/clerk-auth";

export const Route = createFileRoute("/sign-in/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Sign in — CampusBandhu" },
      { name: "description", content: "Sign in to your CampusBandhu account." },
    ],
  }),
  component: SignInPage,
});

export function SignInPage() {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return <Navigate to={CLERK_AFTER_AUTH_URL} replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col items-center">
        <div className="w-full max-w-md text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            New here?{" "}
            <Link to={CLERK_SIGN_UP_URL} className="font-semibold text-primary story-link">
              Create an account
            </Link>
          </p>
        </div>
        <div className="w-full max-w-[28rem] min-h-[380px] flex justify-center [&_.cl-root]:mx-auto">
          <ClerkAuthPanel mode="sign-in">
            <SignIn
              routing="path"
              path={CLERK_SIGN_IN_URL}
              signUpUrl={CLERK_SIGN_UP_URL}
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
