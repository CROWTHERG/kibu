import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import { submitCourseRegistration } from "@/lib/portal-fns";
import { downloadCourseForm } from "@/lib/portalPdf";

export default function CourseRegistrationPanel({ student, available, registered, settings }) {
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const submit = useServerFn(submitCourseRegistration);
  const router = useRouter();

  if (registered.length) {
    const total = registered.reduce((sum, course) => sum + Number(course.units || 0), 0);
    return (
      <Panel
        title={`Registered Courses – ${settings?.active_semester} Semester`}
        description={`${settings?.academic_session} session • ${total} total units`}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadCourseForm({ student, courses: registered, settings })}
          >
            <Download className="mr-2 h-4 w-4" /> Print course form
          </Button>
        }
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Course Title</th>
                <th className="px-5 py-3 text-center">Units</th>
              </tr>
            </thead>
            <tbody>
              {registered.map((course) => (
                <tr key={course.id} className="border-t border-border">
                  <td className="px-5 py-3 font-semibold text-foreground">{course.course_code}</td>
                  <td className="px-5 py-3 text-foreground">{course.course_title}</td>
                  <td className="px-5 py-3 text-center text-foreground">{course.units}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    );
  }

  const totalUnits = available
    .filter((course) => selected.includes(course.id))
    .reduce((sum, course) => sum + Number(course.units || 0), 0);

  const toggle = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));

  const onSubmit = async () => {
    setError("");
    setSaving(true);
    try {
      await submit({ data: { course_ids: selected } });
      await router.invalidate();
    } catch (err) {
      setError(err?.message || "Could not submit your registration.");
    } finally {
      setSaving(false);
    }
  };

  if (!available.length) {
    return (
      <Panel title="Available Courses">
        <p className="text-sm text-muted-foreground">
          No courses have been published for your program in the {settings?.active_semester} semester yet. Please
          check back later.
        </p>
      </Panel>
    );
  }

  return (
    <Panel
      title={`Course Registration – ${settings?.active_semester} Semester`}
      description={`Select the courses for your program. ${settings?.academic_session} session.`}
    >
      <div className="space-y-2">
        {available.map((course) => (
          <label
            key={course.id}
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 hover:bg-muted/50"
          >
            <input
              type="checkbox"
              checked={selected.includes(course.id)}
              onChange={() => toggle(course.id)}
              className="mt-1 h-4 w-4 accent-[hsl(354,70%,46%)]"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-foreground">
                {course.code} · {course.title}
              </span>
              <span className="block text-xs text-muted-foreground">
                {course.units} unit{course.units === 1 ? "" : "s"} · {course.semester} semester
              </span>
            </span>
          </label>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="text-sm font-semibold text-foreground">
          Selected: {selected.length} course{selected.length === 1 ? "" : "s"} · {totalUnits} units
        </p>
        <Button onClick={onSubmit} disabled={!selected.length || saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Registration
        </Button>
      </div>

      {error && <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {settings?.registration_open !== "true" && (
        <p className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Course registration is currently closed.
        </p>
      )}
    </Panel>
  );
}