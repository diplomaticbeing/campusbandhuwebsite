import { createFileRoute } from "@tanstack/react-router";
import { SsoCallbackHandler } from "@/components/SsoCallbackHandler";

export const Route = createFileRoute("/sso-callback")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Signing you in — CampusBandhu" }],
  }),
  component: SsoCallbackHandler,
});
