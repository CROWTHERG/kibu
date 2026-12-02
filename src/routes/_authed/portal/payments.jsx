import { createFileRoute, redirect } from "@tanstack/react-router";
import PaymentPanel from "@/components/portal/PaymentPanel";
import { getStudentPayments } from "@/lib/portal-fns";

export const Route = createFileRoute("/_authed/portal/payments")({
  ssr: false,
  loader: async () => {
    const data = await getStudentPayments();
    if (!data.student) throw redirect({ to: "/onboarding" });
    return data;
  },
  head: () => ({ meta: [{ title: "Payments & Receipts – KIBU" }] }),
  component: PaymentsPage,
});

function PaymentsPage() {
  const { student, settings, payments, feeStatus, applicationFeePaid, tuition, applicationFee } =
    Route.useLoaderData();
  return (
    <PaymentPanel
      student={student}
      settings={settings}
      payments={payments}
      feeStatus={feeStatus}
      applicationFeePaid={applicationFeePaid}
      tuition={tuition}
      applicationFee={applicationFee}
    />
  );
}