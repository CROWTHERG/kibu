import { createFileRoute } from "@tanstack/react-router";
import { RegisterPage } from "@/components/auth/RegisterPage";
import { noIndexHead } from "@/components/site-parts";

export const Route = createFileRoute("/register")({
  ssr: false,
  head: () => noIndexHead("Register | KIBU"),
  component: RegisterPage,
});