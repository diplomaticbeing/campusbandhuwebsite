import { createFileRoute, Outlet } from "@tanstack/react-router";

/** Layout for /sign-up and nested /sign-up/sso-callback (Clerk OAuth). */
export const Route = createFileRoute("/sign-up")({
  component: () => <Outlet />,
});
