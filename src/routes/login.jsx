import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth/LoginPage";
import { noIndexHead } from "@/components/site-parts";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => noIndexHead("Log in | KIBU"),
  component: LoginPage,
});