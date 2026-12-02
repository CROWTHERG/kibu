import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Save, UserCheck, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminUpdateStudent } from "@/lib/admin-fns";

export default function AdminStudentEdit({ student, programs }) {
  const [form, setForm] = useState({
    surname: student.surname || "",
    firstname: student.firstname || "",
    middlename: student.middlename || "",
    phone: student.phone || "",
    address: student.address || "",
    program: student.program || "",
    status: student.status || "active",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const update = useServerFn(adminUpdateStudent);
  const router = useRouter();

  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const persist = async (patch) => {
    setSaving(true);
    setMessage("");
    try {
      await update({ data: { id: student.id, ...patch } });
      setMessage("Student record updated.");
      await router.invalidate();
    } catch (err) {
      setMessage(err?.message || "Could not update this student.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        persist(form);
      }}
      className="space-y-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Surname</span>
          <input className="kibu-input" value={form.surname} onChange={set("surname")} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">First name</span>
          <input className="kibu-input" value={form.firstname} onChange={set("firstname")} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Middle name</span>
          <input className="kibu-input" value={form.middlename} onChange={set("middlename")} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Phone</span>
          <input className="kibu-input" value={form.phone} onChange={set("phone")} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Address</span>
          <textarea rows={2} className="kibu-input" value={form.address} onChange={set("address")} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">Program</span>
          <select className="kibu-input" value={form.program} onChange={set("program")}>
            {programs.map((program) => (
              <option key={program.id} value={program.title}>
                {program.title}
              </option>
            ))}
            {!programs.some((program) => program.title === form.program) && (
              <option value={form.program}>{form.program}</option>
            )}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={saving}>
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save changes
        </Button>
        <Button
          type="button"
          size="sm"
          variant={form.status === "active" ? "outline" : "secondary"}
          disabled={saving}
          onClick={() => {
            const status = form.status === "active" ? "suspended" : "active";
            setForm((prev) => ({ ...prev, status }));
            persist({ status });
          }}
        >
          {form.status === "active" ? (
            <UserX className="mr-2 h-4 w-4" />
          ) : (
            <UserCheck className="mr-2 h-4 w-4" />
          )}
          {form.status === "active" ? "Suspend account" : "Activate account"}
        </Button>
      </div>
      {message && <p className="rounded bg-muted px-3 py-2 text-sm text-foreground">{message}</p>}
    </form>
  );
}