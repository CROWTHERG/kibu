import { createFileRoute } from "@tanstack/react-router";
import SiteLayout from "@/components/SiteLayout";
import { loadFooterData } from "@/lib/server-fns";

export const Route = createFileRoute("/_site")({
  loader: () => loadFooterData(),
  component: SiteLayoutShell,
});

function SiteLayoutShell() {
  const footerContent = Route.useLoaderData();
  return <SiteLayout footerContent={footerContent} />;
}