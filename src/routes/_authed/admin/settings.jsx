import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import { adminGetSettings, adminSaveSettings } from "@/lib/admin-fns";

export const Route = createFileRoute("/_authed/admin/settings")({
  ssr: false,
  loader: () => adminGetSettings(),
  head: () => ({ meta: [{ title: "Academic Settings – KIBU Admin" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const settings = Route.useLoaderData();
  const router = useRouter();
  const save = useServerFn(adminSaveSettings);
  const [form, setForm] = useState({
    academic_session: settings.academic_session,
    active_semester: settings.active_semester === "Second" ? "Second" : "First",
    registration_open: settings.registration_open === "true",
    application_fee: Number(settings.application_fee || 0),
    bank_details: settings.bank_details,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await save({ data: { ...form, application_fee: Number(form.application_fee) } });
      setMessage("Settings saved.");
      await router.invalidate();
    } catch (err) {
      setMessage(err?.message || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Academic Settings</h1>
        <p className="text-sm text-muted-foreground">
          Session, semester, registration window and receipt details.
        </p>
      </div>

      <Panel title="Session & Registration">
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase text-muted-foreground">
                Current academic session
              </span>
              <input className="kibu-input" value={form.academic_session} onChange={set("academic_session")} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase text-muted-foreground">
                Active semester
              </span>
              <select className="kibu-input" value={form.active_semester} onChange={set("active_semester")}>
                <option value="First">First</option>
                <option value="Second">Second</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase text-muted-foreground">
                Application fee (₦)
              </span>
              <input
                type="number"
                min="0"
                className="kibu-input"
                value={form.application_fee}
                onChange={set("application_fee")}
              />
            </label>
            <label className="flex items-center gap-3 rounded-lg border border-border px-4 py-3">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[hsl(354,70%,46%)]"
                checked={form.registration_open}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, registration_open: event.target.checked }))
                }
              />
              <span className="text-sm font-semibold text-foreground">Course registration open</span>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase text-muted-foreground">
              Official bank details / receipt letterhead
            </span>
            <textarea
              rows={5}
              className="kibu-input"
              value={form.bank_details}
              onChange={set("bank_details")}
            />
          </label>

          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save settings
          </Button>
          {message && <p className="text-sm font-semibold text-primary">{message}</p>}
        </form>
      </Panel>
    </div>
  );
}