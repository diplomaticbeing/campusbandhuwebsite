import { createFileRoute, Outlet } from "@tanstack/react-router";

/** Layout for /sign-in and nested /sign-in/sso-callback (Clerk OAuth). */
export const Route = createFileRoute("/sign-in")({
  component: () => <Outlet />,
});
