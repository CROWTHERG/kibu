import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/dashboard")({
  ssr: false,
  beforeLoad: ({ context }) => {
    throw redirect({ to: context.user?.role === "admin" ? "/admin" : "/portal" });
  },
  component: () => null,
});