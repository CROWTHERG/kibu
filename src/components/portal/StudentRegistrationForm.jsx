import { useState } from "react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { registerStudent } from "@/lib/portal-fns";
import { PROGRAM_TIERS, formatNaira, tierOf } from "@/lib/programs";

const EMPTY = {
  surname: "",
  firstname: "",
  middlename: "",
  gender: "Male",
  dob: "",
  phone: "",
  address: "",
  program: "",
  passport_uri: "",
  credential_uri: "",
};

export default function StudentRegistrationForm({ programOptions, email }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = useServerFn(registerStudent);
  const router = useRouter();
  const navigate = useNavigate();

  const options = programOptions?.length ? programOptions : PROGRAM_TIERS.map((t) => t.label);
  const tuition = tierOf(form.program)?.tuition || 0;
  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const upload = async (field, file) => {
    if (!file) return;
    setBusy(field);
    setError("");
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setForm((prev) => ({ ...prev, [field]: file_uri }));
    } catch {
      setError("Upload failed. Please try a smaller file.");
    } finally {
      setBusy("");
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await submit({ data: form });
      await router.invalidate();
      navigate({ to: "/portal" });
    } catch (err) {
      setError(err?.message || "Could not save your registration.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Surname *">
          <input required className="kibu-input" value={form.surname} onChange={set("surname")} />
        </Field>
        <Field label="First Name *">
          <input required className="kibu-input" value={form.firstname} onChange={set("firstname")} />
        </Field>
        <Field label="Middle Name">
          <input className="kibu-input" value={form.middlename} onChange={set("middlename")} />
        </Field>
        <Field label="Gender *">
          <select className="kibu-input" value={form.gender} onChange={set("gender")}>
            <option>Male</option>
            <option>Female</option>
          </select>
        </Field>
        <Field label="Date of Birth *">
          <input required type="date" className="kibu-input" value={form.dob} onChange={set("dob")} />
        </Field>
        <Field label="Email (account)">
          <input readOnly className="kibu-input bg-muted" value={email || ""} />
        </Field>
        <Field label="Phone Number *">
          <input required className="kibu-input" value={form.phone} onChange={set("phone")} />
        </Field>
        <Field label="Program *">
          <select required className="kibu-input" value={form.program} onChange={set("program")}>
            <option value="">Select your program</option>
            {options.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Home Address *" className="sm:col-span-2">
          <textarea required rows={2} className="kibu-input" value={form.address} onChange={set("address")} />
        </Field>
      </div>

      {tuition > 0 && (
        <p className="rounded-lg bg-primary/5 px-4 py-3 text-sm text-foreground">
          Fixed tuition for this program: <strong>{formatNaira(tuition)}</strong>
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <UploadBox
          label="Passport Photograph *"
          hint="JPG or PNG"
          accept="image/*"
          busy={busy === "passport_uri"}
          uploaded={Boolean(form.passport_uri)}
          onChange={(file) => upload("passport_uri", file)}
        />
        <UploadBox
          label="Credential / Certificate"
          hint="PDF or image of your last certificate"
          accept="image/*,application/pdf"
          busy={busy === "credential_uri"}
          uploaded={Boolean(form.credential_uri)}
          onChange={(file) => upload("credential_uri", file)}
        />
      </div>

      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <Button type="submit" disabled={saving} className="w-full sm:w-auto">
        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Create my student record
      </Button>
    </form>
  );
}

function Field({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function UploadBox({ label, hint, accept, busy, uploaded, onChange }) {
  return (
    <div className="rounded-lg border border-dashed border-border p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {uploaded ? "Replace file" : "Choose file"}
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(event) => onChange(event.target.files?.[0])}
        />
      </label>
      {uploaded && <p className="mt-2 text-xs font-semibold text-emerald-700">Uploaded</p>}
    </div>
  );
}