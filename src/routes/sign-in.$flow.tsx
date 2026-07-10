import { createFileRoute } from "@tanstack/react-router";
import { SignInPage } from "@/routes/sign-in.index";

/**
 * Clerk path-based flow uses nested paths such as:
 * /sign-in/forgot-password
 * Route these to the same SignIn component instead of 404.
 */
export const Route = createFileRoute("/sign-in/$flow")({
  ssr: false,
  component: SignInPage,
});

