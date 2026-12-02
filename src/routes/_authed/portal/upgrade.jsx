import { createFileRoute, redirect } from "@tanstack/react-router";
import UpgradePanel from "@/components/portal/UpgradePanel";
import { getStudentUpgrade } from "@/lib/portal-fns";

export const Route = createFileRoute("/_authed/portal/upgrade")({
  ssr: false,
  loader: async () => {
    const data = await getStudentUpgrade();
    if (!data.student) throw redirect({ to: "/onboarding" });
    return data;
  },
  head: () => ({ meta: [{ title: "Program Upgrade – KIBU" }] }),
  component: UpgradePage,
});

function UpgradePage() {
  const { student, currentTier, nextTier, eligiblePrograms, requests } = Route.useLoaderData();
  return (
    <UpgradePanel
      student={student}
      currentTier={currentTier}
      nextTier={nextTier}
      eligiblePrograms={eligiblePrograms}
      requests={requests}
    />
  );
}