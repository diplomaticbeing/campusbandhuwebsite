import { createFileRoute } from "@tanstack/react-router";
import { SignUpPage } from "@/routes/sign-up.index";

/**
 * Clerk path-based flow uses nested paths such as:
 * /sign-up/verify-email-address
 * Route these to the same SignUp component instead of 404.
 */
export const Route = createFileRoute("/sign-up/$flow")({
  ssr: false,
  component: SignUpPage,
});

