import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/components/auth/ForgotPasswordPage";
import { noIndexHead } from "@/components/site-parts";

export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  head: () => noIndexHead("Forgot password | KIBU"),
  component: ForgotPasswordPage,
});