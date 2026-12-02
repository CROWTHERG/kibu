import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth/LoginPage";
import { noIndexHead } from "@/components/site-parts";

export const Route = createFileRoute("/admin-login")({
  ssr: false,
  head: () => noIndexHead("Administrator login | KIBU"),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  return <LoginPage adminLogin showForgotPassword={false} />;
}
