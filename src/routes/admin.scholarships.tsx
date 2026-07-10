import { createFileRoute, Outlet } from "@tanstack/react-router";

/** Layout: list at /admin/scholarships, editor at /admin/scholarships/$scholarshipId */
export const Route = createFileRoute("/admin/scholarships")({
  component: () => <Outlet />,
});
