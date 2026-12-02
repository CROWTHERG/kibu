import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpCircle,
  BookOpen,
  CreditCard,
  UserCheck,
  UserX,
  Users,
  Wallet,
} from "lucide-react";
import Panel from "@/components/portal/Panel";
import StatCard from "@/components/portal/StatCard";
import StatusPill from "@/components/portal/StatusPill";
import { adminOverview } from "@/lib/admin-fns";
import { formatNaira } from "@/lib/programs";

export const Route = createFileRoute("/_authed/admin/")({
  ssr: false,
  loader: () => adminOverview(),
  head: () => ({ meta: [{ title: "Admin Dashboard – KIBU" }] }),
  component: AdminHome,
});

function AdminHome() {
  const data = Route.useLoaderData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground">A snapshot of students, payments and pending actions.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Students" value={data.totalStudents} icon={Users} tone="primary" />
        <StatCard
          label="Paid Students"
          value={data.paidStudents}
          hint="School fees confirmed"
          icon={UserCheck}
          tone="green"
        />
        <StatCard
          label="Unpaid Students"
          value={data.unpaidStudents}
          hint="Fees outstanding"
          icon={UserX}
          tone="amber"
        />
        <StatCard
          label="Revenue Collected"
          value={formatNaira(data.revenue)}
          hint="All verified payments"
          icon={Wallet}
          tone="blue"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/admin/upgrades"
          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-4 shadow-sm transition-colors hover:border-primary/40"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Pending Upgrades
            </p>
            <p className="text-2xl font-extrabold text-foreground">{data.pendingUpgrades}</p>
          </div>
          <ArrowUpCircle className="h-6 w-6 text-primary" />
        </Link>
        <Link
          to="/admin/payments"
          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-4 shadow-sm transition-colors hover:border-primary/40"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Payments to verify
            </p>
            <p className="text-2xl font-extrabold text-foreground">{data.pendingPayments}</p>
          </div>
          <CreditCard className="h-6 w-6 text-primary" />
        </Link>
        <Link
          to="/admin/courses"
          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-4 shadow-sm transition-colors hover:border-primary/40"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Courses in catalog
            </p>
            <p className="text-2xl font-extrabold text-foreground">{data.courses}</p>
          </div>
          <BookOpen className="h-6 w-6 text-primary" />
        </Link>
      </div>

      <Panel
        title="Recent Payments"
        actions={
          <Link to="/admin/payments" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        }
        bodyClassName="p-0"
      >
        {data.recent.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recent.map((payment) => (
                  <tr key={payment.id} className="border-t border-border">
                    <td className="px-5 py-3 font-semibold text-foreground">{payment.student_name}</td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {payment.type === "school_fees" ? "School Fees" : "Application Fee"}
                    </td>
                    <td className="px-5 py-3 text-foreground">{formatNaira(payment.amount)}</td>
                    <td className="px-5 py-3">
                      <StatusPill status={payment.status} />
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