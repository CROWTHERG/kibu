import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import Panel from "@/components/portal/Panel";
import StatusPill from "@/components/portal/StatusPill";
import PrivateFile from "@/components/portal/PrivateFile";
import { submitUpgrade } from "@/lib/portal-fns";

export default function UpgradePanel({ student, nextTier, eligiblePrograms, requests }) {
  const [target, setTarget] = useState("");
  const [documentUri, setDocumentUri] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const submit = useServerFn(submitUpgrade);
  const router = useRouter();

  const pending = requests.some((request) => request.status === "pending");

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setDocumentUri(file_uri);
    } catch {
      setError("Upload failed. Please try a smaller file.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await submit({ data: { target_program: target, document_uri: documentUri || undefined } });
      setTarget("");
      setDocumentUri("");
      await router.invalidate();
    } catch (err) {
      setError(err?.message || "Could not submit your upgrade request.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Panel title="Current Program" description="Your academic standing at KIBU.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Program</p>
            <p className="text-lg font-bold text-foreground">{student.program}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Eligible next tier</p>
            <p className="text-lg font-bold text-foreground">{nextTier ? nextTier.label : "Highest tier reached"}</p>
          </div>
        </div>
        {nextTier && (
          <p className="mt-4 rounded-lg bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
            Entry requirement for {nextTier.label}: {nextTier.requirement}. Fixed tuition:{" "}
            {nextTier.tuition.toLocaleString("en-NG", { style: "currency", currency: "NGN" })}
          </p>
        )}
      </Panel>

      {nextTier && !pending && (
        <Panel title="Apply for Upgrade" description="Upload your certificate or transcript for verification.">
          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Target program
              </span>
              <select required className="kibu-input" value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="">Select program</option>
                {eligiblePrograms.map((program) => (
                  <option key={program.id} value={program.title}>
                    {program.title}
                  </option>
                ))}
                {!eligiblePrograms.length && <option value={nextTier.label}>{nextTier.label}</option>}
              </select>
            </label>

            <div className="rounded-lg border border-dashed border-border p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Supporting document
              </p>
              <p className="mt-1 text-xs text-muted-foreground">PDF or image of your previous certificate/transcript</p>
              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-semibold hover:bg-muted">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {documentUri ? "Replace file" : "Choose file"}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(event) => upload(event.target.files?.[0])}
                />
              </label>
              {documentUri && <p className="mt-2 text-xs font-semibold text-emerald-700">Uploaded</p>}
            </div>

            <Button type="submit" disabled={saving || !target}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Submit upgrade request
            </Button>
            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          </form>
        </Panel>
      )}

      <Panel title="My Upgrade Requests" bodyClassName="p-0">
        {requests.length ? (
          <div className="divide-y divide-border">
            {requests.map((request) => (
              <div key={request.id} className="flex flex-wrap items-start justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground">
                    {request.current_program} → {request.target_program}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Requested {(request.created_date || "").slice(0, 10)}
                  </p>
                  {request.admin_comment && (
                    <p className="mt-2 rounded bg-muted/60 px-3 py-2 text-sm text-foreground">
                      Admin feedback: {request.admin_comment}
                    </p>
                  )}
                  {request.document_uri && (
                    <div className="mt-2">
                      <PrivateFile fileUri={request.document_uri} label="View uploaded document" />
                    </div>
                  )}
                </div>
                <StatusPill status={request.status} />
              </div>
            ))}
          </div>
        ) : (
          <p className="p-5 text-sm text-muted-foreground">You have not applied for an upgrade yet.</p>
        )}
      </Panel>
    </div>
  );
}