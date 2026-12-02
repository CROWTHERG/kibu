import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/auth/ResetPasswordPage";
import { noIndexHead } from "@/components/site-parts";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => noIndexHead("Reset password | KIBU"),
  component: ResetPasswordPage,
});