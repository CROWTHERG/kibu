import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import StatusPill from "@/components/portal/StatusPill";
import { adminListStudents, adminPrograms } from "@/lib/admin-fns";

export const Route = createFileRoute("/_authed/admin/students")({
  ssr: false,
  validateSearch: (search) => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    program: typeof search.program === "string" && search.program ? search.program : undefined,
    fee: search.fee === "paid" || search.fee === "unpaid" ? search.fee : undefined,
    status: search.status === "active" || search.status === "suspended" ? search.status : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [rows, programs] = await Promise.all([
      adminListStudents({
        data: { search: deps.q, program: deps.program, fee: deps.fee, status: deps.status },
      }),
      adminPrograms(),
    ]);
    return { rows, programs };
  },
  head: () => ({ meta: [{ title: "Students – KIBU Admin" }] }),
  component: StudentsPage,
});

function StudentsPage() {
  const { rows, programs } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [term, setTerm] = useState(search.q || "");

  const apply = (patch) => navigate({ to: "/admin/students", search: (prev) => ({ ...prev, ...patch }) });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Students</h1>
          <p className="text-sm text-muted-foreground">{rows.length} student record(s) match your filters.</p>
        </div>
      </div>

      <Panel bodyClassName="p-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            apply({ q: term || undefined });
          }}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              className="kibu-input pl-9"
              placeholder="Search name, email, matric"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
            />
          </div>
          <select
            className="kibu-input"
            value={search.program || ""}
            onChange={(event) => apply({ program: event.target.value || undefined })}
          >
            <option value="">All programs</option>
            {programs.map((program) => (
              <option key={program.id} value={program.title}>
                {program.title}
              </option>
            ))}
          </select>
          <select
            className="kibu-input"
            value={search.fee || ""}
            onChange={(event) => apply({ fee: event.target.value || undefined })}
          >
            <option value="">All fee statuses</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Not paid</option>
          </select>
          <div className="flex gap-2">
            <select
              className="kibu-input"
              value={search.status || ""}
              onChange={(event) => apply({ status: event.target.value || undefined })}
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
            <Button type="submit" size="sm" className="shrink-0">
              Search
            </Button>
          </div>
        </form>
      </Panel>

      <Panel bodyClassName="p-0">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Program</th>
                  <th className="px-5 py-3">CGPA</th>
                  <th className="px-5 py-3">Fees</th>
                  <th className="px-5 py-3">Account</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map((student) => (
                  <tr key={student.id} className="border-t border-border">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-foreground">
                        {student.surname} {student.firstname}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {student.matric_no} · {student.email}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-foreground">{student.program}</td>
                    <td className="px-5 py-3 text-foreground">{Number(student.cgpa || 0).toFixed(2)}</td>
                    <td className="px-5 py-3">
                      <StatusPill status={student.fee_status} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusPill status={student.status || "active"} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to="/admin/students/$studentId"
                        params={{ studentId: student.id }}
                        className="text-sm font-semibold text-primary hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-5 text-sm text-muted-foreground">No students match your filters.</p>
        )}
      </Panel>
    </div>
  );
}