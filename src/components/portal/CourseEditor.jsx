import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminSaveCourse } from "@/lib/admin-fns";

export default function CourseEditor({ programs, course, onDone }) {
  const [form, setForm] = useState({
    code: course?.code || "",
    title: course?.title || "",
    units: course?.units || 3,
    program: course?.program || programs[0]?.title || "",
    semester: course?.semester || "First",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const save = useServerFn(adminSaveCourse);
  const router = useRouter();

  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await save({ data: { ...form, units: Number(form.units), id: course?.id } });
      await router.invalidate();
      onDone?.();
    } catch (err) {
      setError(err?.message || "Could not save this course.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Course Code</span>
          <input required className="kibu-input" value={form.code} onChange={set("code")} placeholder="THE101" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Units</span>
          <input
            required
            type="number"
            min="1"
            max="12"
            className="kibu-input"
            value={form.units}
            onChange={set("units")}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Course Title</span>
        <input required className="kibu-input" value={form.title} onChange={set("title")} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Program</span>
          <select required className="kibu-input" value={form.program} onChange={set("program")}>
            <option value="">Select program</option>
            {programs.map((program) => (
              <option key={program.id} value={program.title}>
                {program.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Semester</span>
          <select className="kibu-input" value={form.semester} onChange={set("semester")}>
            <option>First</option>
            <option>Second</option>
          </select>
        </label>
      </div>
      {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {course ? "Save changes" : "Add course"}
        </Button>
        {onDone && (
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}