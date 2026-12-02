import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import StatusPill from "@/components/portal/StatusPill";
import { initializePayment, verifyPayment } from "@/lib/portal-fns";
import { formatNaira } from "@/lib/programs";
import { downloadReceipt } from "@/lib/portalPdf";

export default function PaymentPanel({
  student,
  settings,
  payments,
  feeStatus,
  applicationFeePaid,
  tuition,
  applicationFee,
}) {
  const [type, setType] = useState("school_fees");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const startPayment = useServerFn(initializePayment);
  const confirmPayment = useServerFn(verifyPayment);
  const router = useRouter();

  const schoolFeesPaid = feeStatus === "paid";
  const selectedTypePaid = type === "school_fees" ? schoolFeesPaid : applicationFeePaid;
  const amount = type === "school_fees" ? tuition : applicationFee;

  useEffect(() => {
    const url = new URL(window.location.href);
    const reference = url.searchParams.get("reference") || url.searchParams.get("trxref");
    if (!reference) return;

    url.searchParams.delete("reference");
    url.searchParams.delete("trxref");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);

    let active = true;
    setSaving(true);
    setError("");
    setNotice("");
    confirmPayment({ data: { reference } })
      .then(async (result) => {
        if (!active) return;
        if (result.status === "paid") {
          setNotice("Paystack confirmed your payment. Your receipt is ready below.");
          if (result.type === "application_fee") {
            await router.invalidate();
            window.location.assign("/portal");
            return;
          }
        } else if (result.status === "failed") {
          setError("Paystack reports this payment was not completed. You can start a new payment.");
        } else {
          setNotice("Paystack has not confirmed this payment yet. Please check again shortly.");
        }
        await router.invalidate();
      })
      .catch((err) => {
        if (active) setError(err?.message || "Could not verify your payment with Paystack.");
      })
      .finally(() => {
        if (active) setSaving(false);
      });

    return () => {
      active = false;
    };
  }, [confirmPayment, router]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const callbackUrl = new URL("/portal/payments", window.location.origin).toString();
      const result = await startPayment({ data: { type, callback_url: callbackUrl } });
      if (!result.authorization_url) throw new Error("Paystack did not return a checkout link.");
      window.location.assign(result.authorization_url);
    } catch (err) {
      setError(err?.message || "Could not start your payment with Paystack.");
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Make a Payment" description="Complete your payment securely through Paystack.">
          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Payment type
              </span>
              <select className="kibu-input" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="school_fees">
                  School Fees{schoolFeesPaid ? " (Paid)" : ""}
                </option>
                <option value="application_fee">
                  Application Fee{applicationFeePaid ? " (Paid)" : ""}
                </option>
              </select>
            </label>

            <div className="rounded-lg bg-primary/5 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {selectedTypePaid ? "Payment status" : "Amount due"}
              </p>
              <p className={`text-2xl font-extrabold ${selectedTypePaid ? "text-emerald-700" : "text-primary"}`}>
                {selectedTypePaid ? "Paid" : formatNaira(amount)}
              </p>
              <p className="text-xs text-muted-foreground">
                {selectedTypePaid ? "This fee has already been paid." : student.program}
              </p>
            </div>

            <Button type="submit" disabled={saving || selectedTypePaid} className="w-full">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {selectedTypePaid ? "Already paid" : "Pay with Paystack"}
            </Button>
            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            {notice && <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
          </form>
        </Panel>

        <Panel title="Secure Checkout" description="Your payment is processed by Paystack.">
          <p className="text-sm leading-relaxed text-muted-foreground">
            You will be redirected to Paystack to complete your payment. Your account will be updated automatically
            after Paystack confirms the transaction.
          </p>
        </Panel>
      </div>

      <Panel title="Payment History" description="All your transactions and receipts." bodyClassName="p-0">
        {payments.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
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
                    <td className="px-5 py-3 font-semibold text-foreground">
                      {payment.type === "school_fees" ? "School Fees" : "Application Fee"}
                    </td>
                    <td className="px-5 py-3 text-foreground">{formatNaira(payment.amount)}</td>
                    <td className="px-5 py-3 text-muted-foreground">{payment.reference}</td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {(payment.paid_date || payment.created_date || "").slice(0, 10)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusPill status={payment.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadReceipt({ student, payment, settings })}
                      >
                        <Printer className="mr-1.5 h-4 w-4" /> Receipt
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-5 text-sm text-muted-foreground">No payments recorded yet.</p>
        )}
      </Panel>
    </div>
  );
}