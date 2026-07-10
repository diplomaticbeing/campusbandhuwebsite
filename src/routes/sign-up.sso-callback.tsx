import { createFileRoute } from "@tanstack/react-router";
import { SsoCallbackHandler } from "@/components/SsoCallbackHandler";

/** Clerk path routing may send OAuth here: /sign-up/sso-callback */
export const Route = createFileRoute("/sign-up/sso-callback")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Signing you in — CampusBandhu" }],
  }),
  component: SsoCallbackHandler,
});
