import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import Panel from "@/components/portal/Panel";
import StatusPill from "@/components/portal/StatusPill";
import PrivateFile from "@/components/portal/PrivateFile";
import AdminStudentEdit from "@/components/portal/AdminStudentEdit";
import { adminGetStudent, adminPrograms } from "@/lib/admin-fns";
import { formatNaira } from "@/lib/programs";

export const Route = createFileRoute("/_authed/admin/students_/$studentId")({
  ssr: false,
  loader: async ({ params }) => {
    const [record, programs] = await Promise.all([
      adminGetStudent({ data: { id: params.studentId } }),
      adminPrograms(),
    ]);
    return { record, programs };
  },
  head: () => ({ meta: [{ title: "Student Profile – KIBU Admin" }] }),
  component: StudentProfilePage,
});

function StudentProfilePage() {
  const { record, programs } = Route.useLoaderData();

  if (!record) {
    return (
      <Panel title="Student not found">
        <Link to="/admin/students" className="text-sm font-semibold text-primary hover:underline">
          Back to students
        </Link>
      </Panel>
    );
  }

  const { student, registrations, results, payments, upgrades, cgpa, feeStatus } = record;

  return (
    <div className="space-y-6">
      <Link
        to="/admin/students"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to students
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Bio-data" className="lg:col-span-2">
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
              <Detail label="Matric / Student ID">{student.matric_no || "—"}</Detail>
              <Detail label="Program">{student.program}</Detail>
              <Detail label="Email">{student.email}</Detail>
              <Detail label="Phone">{student.phone || "—"}</Detail>
              <Detail label="Date of birth">{student.dob || "—"}</Detail>
              <Detail label="Address">{student.address || "—"}</Detail>
              <Detail label="CGPA">{Number(cgpa || 0).toFixed(2)} / 4.00</Detail>
              <Detail label="Fees">
                <StatusPill status={feeStatus} />
              </Detail>
              <Detail label="Account">
                <StatusPill status={student.status || "active"} />
              </Detail>
              <Detail label="Credential">
                <PrivateFile fileUri={student.credential_uri} label="View credential" />
              </Detail>
            </dl>
          </div>
        </Panel>

        <Panel title="Edit Student" description="Correct registration errors or change status.">
          <AdminStudentEdit student={student} programs={programs} />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Registered Courses" bodyClassName="p-0">
          {registrations.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3 text-center">Units</th>
                    <th className="px-4 py-3">Session</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((row) => (
                    <tr key={row.id} className="border-t border-border">
                      <td className="px-4 py-2.5 font-semibold text-foreground">{row.course_code}</td>
                      <td className="px-4 py-2.5 text-foreground">{row.course_title}</td>
                      <td className="px-4 py-2.5 text-center text-foreground">{row.units}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {row.session} · {row.semester}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-5 text-sm text-muted-foreground">No course registration yet.</p>
          )}
        </Panel>

        <Panel title="Results" bodyClassName="p-0">
          {results.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3 text-center">Score</th>
                    <th className="px-4 py-3 text-center">Grade</th>
                    <th className="px-4 py-3">Published</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((row) => (
                    <tr key={row.id} className="border-t border-border">
                      <td className="px-4 py-2.5 font-semibold text-foreground">{row.course_code}</td>
                      <td className="px-4 py-2.5 text-center text-foreground">{row.score}</td>
                      <td className="px-4 py-2.5 text-center font-bold text-primary">{row.grade}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{row.published ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-5 text-sm text-muted-foreground">No results recorded yet.</p>
          )}
        </Panel>

        <Panel title="Payments" bodyClassName="p-0">
          {payments.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-t border-border">
                      <td className="px-4 py-2.5 text-foreground">
                        {payment.type === "school_fees" ? "School Fees" : "Application Fee"}
                      </td>
                      <td className="px-4 py-2.5 text-foreground">{formatNaira(payment.amount)}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{payment.reference}</td>
                      <td className="px-4 py-2.5">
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

        <Panel title="Upgrade Requests" bodyClassName="p-0">
          {upgrades.length ? (
            <div className="divide-y divide-border">
              {upgrades.map((request) => (
                <div key={request.id} className="flex items-start justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {request.current_program} → {request.target_program}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(request.created_date || "").slice(0, 10)}
                    </p>
                    {request.document_uri && (
                      <div className="mt-1">
                        <PrivateFile fileUri={request.document_uri} label="View document" />
                      </div>
                    )}
                  </div>
                  <StatusPill status={request.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="p-5 text-sm text-muted-foreground">No upgrade requests.</p>
          )}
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