import { useState } from "react";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import StatusPill from "@/components/portal/StatusPill";
import { adminListPayments, adminVerifyPayment } from "@/lib/admin-fns";
import { formatNaira } from "@/lib/programs";

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "paid", label: "Paid" },
  { key: "rejected", label: "Rejected" },
];

export const Route = createFileRoute("/_authed/admin/payments")({
  ssr: false,
  validateSearch: (search) => ({
    status: TABS.some((tab) => tab.key === search.status) ? search.status : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => adminListPayments({ data: deps.status ? { status: deps.status } : {} }),
  head: () => ({ meta: [{ title: "Payments – KIBU Admin" }] }),
  component: PaymentsAdminPage,
});

function PaymentsAdminPage() {
  const payments = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const verify = useServerFn(adminVerifyPayment);
  const [busyId, setBusyId] = useState("");

  const act = async (payment, status) => {
    setBusyId(payment.id);
    try {
      await verify({ data: { id: payment.id, status } });
      await router.invalidate();
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Payments</h1>
        <p className="text-sm text-muted-foreground">
          Verify bank transfers and track paid versus unpaid students.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => navigate({ to: "/admin/payments", search: { status: tab.key } })}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              (search.status || "pending") === tab.key
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Panel bodyClassName="p-0">
        {payments.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-t border-border">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-foreground">{payment.student_name}</p>
                      <p className="text-xs text-muted-foreground">{payment.student_email}</p>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {payment.type === "school_fees" ? "School Fees" : "Application Fee"}
                    </td>
                    <td className="px-5 py-3 font-semibold text-foreground">{formatNaira(payment.amount)}</td>
                    <td className="px-5 py-3 text-muted-foreground">{payment.reference}</td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {(payment.paid_date || payment.created_date || "").slice(0, 10)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusPill status={payment.status} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        {payment.status !== "paid" && (
                          <Button size="sm" variant="ghost" disabled={busyId === payment.id} onClick={() => act(payment, "paid")}>
                            {busyId === payment.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4 text-emerald-600" />
                            )}
                          </Button>
                        )}
                        {payment.status !== "rejected" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={busyId === payment.id}
                            onClick={() => act(payment, "rejected")}
                          >
                            <X className="h-4 w-4 text-red-600" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-5 text-sm text-muted-foreground">No payments in this view.</p>
        )}
      </Panel>
    </div>
  );
}