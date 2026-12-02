import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import CourseEditor from "@/components/portal/CourseEditor";
import { adminDeleteCourse, adminListCourses, adminPrograms } from "@/lib/admin-fns";

export const Route = createFileRoute("/_authed/admin/courses")({
  ssr: false,
  validateSearch: (search) => ({
    program: typeof search.program === "string" && search.program ? search.program : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [courses, programs] = await Promise.all([
      adminListCourses({ data: deps.program ? { program: deps.program } : {} }),
      adminPrograms(),
    ]);
    return { courses, programs };
  },
  head: () => ({ meta: [{ title: "Courses – KIBU Admin" }] }),
  component: CoursesPage,
});

function CoursesPage() {
  const { courses, programs } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const remove = useServerFn(adminDeleteCourse);
  const [editing, setEditing] = useState(null);

  const onDelete = async (course) => {
    if (!window.confirm(`Delete ${course.code} – ${course.title}? This also removes its registrations.`)) return;
    await remove({ data: { id: course.id } });
    await router.invalidate();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Courses</h1>
          <p className="text-sm text-muted-foreground">Manage the course catalog for every program.</p>
        </div>
        <Button onClick={() => setEditing(editing === "new" ? null : "new")}>
          <Plus className="mr-2 h-4 w-4" /> Add course
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          className="kibu-input max-w-xs"
          value={search.program || ""}
          onChange={(event) =>
            navigate({
              to: "/admin/courses",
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
      </div>

      {editing && (
        <Panel
          title={editing === "new" ? "Add Course" : `Edit ${editing.code}`}
          description="Course code, title, unit load, program and semester."
        >
          <CourseEditor programs={programs} course={editing === "new" ? null : editing} onDone={() => setEditing(null)} />
        </Panel>
      )}

      <Panel bodyClassName="p-0">
        {courses.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3 text-center">Units</th>
                  <th className="px-5 py-3">Program</th>
                  <th className="px-5 py-3">Semester</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course.id} className="border-t border-border">
                    <td className="px-5 py-3 font-semibold text-foreground">{course.code}</td>
                    <td className="px-5 py-3 text-foreground">{course.title}</td>
                    <td className="px-5 py-3 text-center text-foreground">{course.units}</td>
                    <td className="px-5 py-3 text-muted-foreground">{course.program}</td>
                    <td className="px-5 py-3 text-muted-foreground">{course.semester}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setEditing(course)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => onDelete(course)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-5 text-sm text-muted-foreground">No courses yet. Add the first one.</p>
        )}
      </Panel>
    </div>
  );
}