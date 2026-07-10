import { createFileRoute, Outlet } from "@tanstack/react-router";

/** Layout: list at /admin/colleges, editor at /admin/colleges/$collegeId */
export const Route = createFileRoute("/admin/colleges")({
  component: () => <Outlet />,
});
