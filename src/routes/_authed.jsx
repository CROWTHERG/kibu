import { createFileRoute, Outlet } from "@tanstack/react-router";
import { requireSignedIn, AuthGateError } from "@/components/auth/AuthGate";
import { noIndexHead } from "@/components/site-parts";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  head: () => noIndexHead("Student and Admin Portal | KIBU"),
  errorComponent: AuthGateError,
  component: AuthedLayout,
});

function AuthedLayout() {
  return <Outlet />;
}