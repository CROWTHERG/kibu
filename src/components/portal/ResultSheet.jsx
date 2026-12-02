import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, EyeOff, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import { gradeFor } from "@/lib/grading";
import { adminPublishResults, adminSaveResults } from "@/lib/admin-fns";

export default function ResultSheet({ sheet }) {
  const [scores, setScores] = useState(() => {
    const map = {};
    for (const row of sheet.results) map[row.student_id] = String(row.score ?? "");
    return map;
  });
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState("");
  const save = useServerFn(adminSaveResults);
  const publish = useServerFn(adminPublishResults);
  const router = useRouter();

  if (!sheet.students.length) {
    return (
      <Panel title={`${sheet.course.code} – ${sheet.course.title}`}>
        <p className="text-sm text-muted-foreground">
          No student has registered this course for the {sheet.session} session yet.
        </p>
      </Panel>
    );
  }

  const onSave = async () => {
    const entries = sheet.students
      .filter((student) => scores[student.id] !== "" && scores[student.id] !== undefined)
      .map((student) => ({
        student_id: student.id,
        student_email: student.email,
        score: Number(scores[student.id]),
      }));
    if (!entries.length) {
      setMessage("Enter at least one score.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      await save({ data: { course_id: sheet.course.id, session: sheet.session, entries } });
      setMessage("Scores saved. Publish when you are ready.");
      await router.invalidate();
    } catch (err) {
      setMessage(err?.message || "Could not save scores.");
    } finally {
      setSaving(false);
    }
  };

  const onPublish = async () => {
    setPublishing(true);
    setMessage("");
    try {
      await publish({
        data: { course_id: sheet.course.id, session: sheet.session, published: !sheet.published },
      });
      setMessage(sheet.published ? "Results unpublished." : "Results published to students.");
      await router.invalidate();
    } catch (err) {
      setMessage(err?.message || "Could not update publication.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <Panel
      title={`${sheet.course.code} – ${sheet.course.title}`}
      description={`${sheet.course.program} • ${sheet.course.units} units • ${sheet.session} session`}
      actions={
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={onSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save scores
          </Button>
          <Button size="sm" variant={sheet.published ? "outline" : "secondary"} onClick={onPublish} disabled={publishing}>
            {publishing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : sheet.published ? (
              <EyeOff className="mr-2 h-4 w-4" />
            ) : (
              <CheckCircle2 className="mr-2 h-4 w-4" />
            )}
            {sheet.published ? "Unpublish" : "Publish"}
          </Button>
        </div>
      }
      bodyClassName="p-0"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Student</th>
              <th className="px-5 py-3">Matric No.</th>
              <th className="px-5 py-3 w-32">Score</th>
              <th className="px-5 py-3">Grade</th>
              <th className="px-5 py-3">Points</th>
            </tr>
          </thead>
          <tbody>
            {sheet.students.map((student) => {
              const value = scores[student.id] ?? "";
              const grade = value === "" ? null : gradeFor(Number(value));
              return (
                <tr key={student.id} className="border-t border-border">
                  <td className="px-5 py-3 font-semibold text-foreground">
                    {student.surname} {student.firstname}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{student.matric_no}</td>
                  <td className="px-5 py-3">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="kibu-input w-24"
                      value={value}
                      onChange={(event) =>
                        setScores((prev) => ({ ...prev, [student.id]: event.target.value }))
                      }
                    />
                  </td>
                  <td className="px-5 py-3 font-semibold text-foreground">{grade?.grade || "—"}</td>
                  <td className="px-5 py-3 text-muted-foreground">{grade?.points ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {message && <p className="px-5 py-3 text-sm font-semibold text-primary">{message}</p>}
    </Panel>
  );
}