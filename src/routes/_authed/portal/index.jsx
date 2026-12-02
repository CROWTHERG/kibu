import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CreditCard, GraduationCap, Wallet } from "lucide-react";
import Panel from "@/components/portal/Panel";
import StatCard from "@/components/portal/StatCard";
import StatusPill from "@/components/portal/StatusPill";
import PrivateFile from "@/components/portal/PrivateFile";
import { getPortalOverview } from "@/lib/portal-fns";
import { formatNaira } from "@/lib/programs";

export const Route = createFileRoute("/_authed/portal/")({
  ssr: false,
  loader: async () => {
    const data = await getPortalOverview();
    if (!data.student) throw redirect({ to: "/onboarding" });
    return data;
  },
  head: () => ({ meta: [{ title: "Student Portal – KIBU" }] }),
  component: PortalHome,
});

function PortalHome() {
  const data = Route.useLoaderData();
  const { student, settings } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Welcome, {student.firstname}</h1>
        <p className="text-sm text-muted-foreground">
          {student.program} • {settings.academic_session} session • {settings.active_semester} semester
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current CGPA"
          value={`${Number(data.cgpa || 0).toFixed(2)} / 4.00`}
          hint={`${data.units} units completed`}
          icon={GraduationCap}
          tone="primary"
        />
        <StatCard
          label="Fee Status"
          value={data.feeStatus === "paid" ? "Paid" : "Not paid"}
          hint={`Tuition ${formatNaira(data.tuition)}`}
          icon={Wallet}
          tone={data.feeStatus === "paid" ? "green" : "amber"}
        />
        <StatCard
          label="Registered Courses"
          value={data.registeredCourses}
          hint={`${settings.active_semester} semester`}
          icon={BookOpen}
          tone="blue"
        />
        <StatCard
          label="Pending Payments"
          value={data.pendingPayments}
          hint="Awaiting verification"
          icon={CreditCard}
          tone="slate"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="My Profile" className="lg:col-span-2">
          <div className="flex flex-col gap-5 sm:flex-row">
            <PrivateFile
              fileUri={student.passport_uri}
              image
              alt={`${student.firstname} passport`}
              className="h-36 w-28 shrink-0 rounded-lg border border-border object-cover"
            />
            <dl className="grid flex-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              <Detail label="Full name">
                {student.surname} {student.firstname} {student.middlename || ""}
              </Detail>
              <Detail label="Matric / Student ID">{student.matric_no || "Pending"}</Detail>
              <Detail label="Program">{student.program}</Detail>
              <Detail label="Email">{student.email}</Detail>
              <Detail label="Phone">{student.phone || "—"}</Detail>
              <Detail label="Account status">
                <StatusPill status={student.status || "active"} />
              </Detail>
              <Detail label="Fee status">
                <StatusPill status={data.feeStatus} />
              </Detail>
              <Detail label="Credential">
                <PrivateFile fileUri={student.credential_uri} label="View credential" />
              </Detail>
            </dl>
          </div>
        </Panel>

        <Panel title="Quick Actions">
          <div className="space-y-2">
            <QuickLink to="/portal/courses" icon={BookOpen} label="Register courses" />
            <QuickLink to="/portal/results" icon={GraduationCap} label="View results" />
            <QuickLink to="/portal/payments" icon={CreditCard} label="Pay fees & receipts" />
            <QuickLink to="/portal/upgrade" icon={ArrowRight} label="Apply for upgrade" />
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Detail({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="truncate text-sm font-medium text-foreground">{children}</dd>
    </div>
  );
}

function QuickLink({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
    >
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" /> {label}
      </span>
      <ArrowRight className="h-4 w-4 text-muted-foreground" />
    </Link>
  );
}