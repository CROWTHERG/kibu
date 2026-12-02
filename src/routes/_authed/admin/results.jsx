import { createFileRoute, useNavigate } from "@tanstack/react-router";
import Panel from "@/components/portal/Panel";
import ResultSheet from "@/components/portal/ResultSheet";
import { adminCourseSheet, adminListCourses, adminPrograms } from "@/lib/admin-fns";

export const Route = createFileRoute("/_authed/admin/results")({
  ssr: false,
  validateSearch: (search) => ({
    program: typeof search.program === "string" && search.program ? search.program : undefined,
    course: typeof search.course === "string" && search.course ? search.course : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [programs, courses] = await Promise.all([
      adminPrograms(),
      adminListCourses({ data: deps.program ? { program: deps.program } : {} }),
    ]);
    const sheet = deps.course ? await adminCourseSheet({ data: { course_id: deps.course } }) : null;
    return { programs, courses, sheet };
  },
  head: () => ({ meta: [{ title: "Results & Grading – KIBU Admin" }] }),
  component: ResultsAdminPage,
});

function ResultsAdminPage() {
  const { programs, courses, sheet } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Results & Grading</h1>
        <p className="text-sm text-muted-foreground">
          Enter scores per course. GPA and CGPA are calculated automatically on the 4.00 scale.
        </p>
      </div>

      <Panel bodyClassName="p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Program</span>
            <select
              className="kibu-input"
              value={search.program || ""}
              onChange={(event) =>
                navigate({
                  to: "/admin/results",
                  search: { program: event.target.value || undefined },
                })
              }
            >
              <option value="">All programs</option>
              {programs.map((program) => (
                <option key={program.id} value={program.title}>
                  {program.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Course</span>
            <select
              className="kibu-input"
              value={search.course || ""}
              onChange={(event) =>
                navigate({
                  to: "/admin/results",
                  search: (prev) => ({ ...prev, course: event.target.value || undefined }),
                })
              }
            >
              <option value="">Select a course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} – {course.title}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Panel>

      {sheet ? (
        <ResultSheet key={`${sheet.course.id}-${sheet.session}`} sheet={sheet} />
      ) : (
        <Panel title="Grade a course">
          <p className="text-sm text-muted-foreground">
            Select a program and a course to see every registered student and enter their scores.
          </p>
        </Panel>
      )}
    </div>
  );
}