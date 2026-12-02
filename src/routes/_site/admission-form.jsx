import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Upload, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { requireSignedIn } from "@/components/auth/AuthGate";
import { useAuth } from "@/lib/AuthContext";
import PageHero from "@/components/PageHero";
import { loadSiteData } from "@/lib/server-fns";
import { submitAdmission } from "@/lib/portal-fns";
import { SectionHeading, pageMeta } from "@/components/site-parts";

export const Route = createFileRoute("/_site/admission-form")({
  beforeLoad: requireSignedIn,
  loader: () => loadSiteData(),
  head: () =>
    pageMeta({
      title: "Admission Form | KIBU",
      description:
        "Complete your KIBU admission application with your contact details and chosen academic program.",
      path: "/admission-form",
      index: false,
    }),
  component: AdmissionFormPage,
});

const EMPTY = {
  surname: "", firstname: "", middlename: "", gender: "", dob: "",
  phone: "", address: "", program: "", qualification: "", referee: "", referee_phone: "",
};

function AdmissionFormPage() {
  const { content, programs } = Route.useLoaderData();
  const { user } = useAuth();
  const submit = useServerFn(submitAdmission);
  const [form, setForm] = useState(EMPTY);
  const [passportUri, setPassportUri] = useState("");
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setPassportUri(file_uri);
      toast.success("Passport photo uploaded.");
    } catch {
      toast.error("Could not upload photo. Try again.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!passportUri) {
      toast.error("Please upload your passport photo.");
      return;
    }
    setSending(true);
    try {
      const callbackUrl = new URL("/portal/payments", window.location.origin).toString();
      const result = await submit({
        data: { ...form, passport_uri: passportUri, callback_url: callbackUrl },
      });
      if (!result.authorization_url) throw new Error("Paystack did not return a checkout link.");
      window.location.assign(result.authorization_url);
    } catch (error) {
      toast.error(error?.message || "Could not start your application payment. Please try again.");
      setSending(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Apply Now"
        title={content.admission_form_hero_title}
        subtitle={content.admission_form_hero_subtitle}
        image={content.hero_image}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-3xl">
          <SectionHeading
            eyebrow="Application"
            title="Student Application Form"
            subtitle={`Signed in as ${user?.email}. Please provide accurate information. Fields marked * are required.`}
          />

          <form onSubmit={onSubmit} className="space-y-8">
            <Fieldset legend="Personal Information">
              <Row>
                <Field label="Surname *"><input required value={form.surname} onChange={set("surname")} className="kibu-input" /></Field>
                <Field label="First Name *"><input required value={form.firstname} onChange={set("firstname")} className="kibu-input" /></Field>
              </Row>
              <Row>
                <Field label="Middle Name"><input value={form.middlename} onChange={set("middlename")} className="kibu-input" /></Field>
                <Field label="Gender *">
                  <select required value={form.gender} onChange={set("gender")} className="kibu-input">
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </Field>
              </Row>
              <Row>
                <Field label="Date of Birth *"><input type="date" required value={form.dob} onChange={set("dob")} className="kibu-input" /></Field>
                <Field label="Email Address"><input type="email" value={user?.email || ""} readOnly className="kibu-input bg-muted" /></Field>
              </Row>
              <Row>
                <Field label="Phone Number *"><input type="tel" required value={form.phone} onChange={set("phone")} className="kibu-input" /></Field>
                <Field label="Home Address *"><input required value={form.address} onChange={set("address")} className="kibu-input" /></Field>
              </Row>
              <Field label="Upload Passport Photo *">
                <input type="file" accept="image/*" onChange={onFile} required className="kibu-input" />
                {uploading && <span className="ml-2 text-sm text-muted-foreground">Uploading...</span>}
                {passportUri && !uploading && (
                  <span className="ml-2 inline-flex items-center gap-1 text-sm font-semibold text-green-600">
                    <CheckCircle2 className="h-4 w-4" /> Uploaded
                  </span>
                )}
              </Field>
            </Fieldset>

            <Fieldset legend="Program Details">
              <Row>
                <Field label="Program Applying For *">
                  <select required value={form.program} onChange={set("program")} className="kibu-input">
                    <option value="">Select Program</option>
                    {programs.map((p) => <option key={p.id} value={p.title}>{p.title}</option>)}
                  </select>
                </Field>
              </Row>
              <Field label="Highest Qualification *"><input required value={form.qualification} onChange={set("qualification")} placeholder="e.g. WAEC, Diploma" className="kibu-input" /></Field>
            </Fieldset>

            <Fieldset legend="Parent / Guardian Information">
              <Row>
                <Field label="Parent/Guardian Name *"><input required value={form.referee} onChange={set("referee")} className="kibu-input" /></Field>
                <Field label="Parent/Guardian Phone *"><input type="tel" required value={form.referee_phone} onChange={set("referee_phone")} className="kibu-input" /></Field>
              </Row>
            </Fieldset>

            <div className="rounded-2xl bg-accent/50 p-6 text-center">
              <p className="text-lg text-foreground">
                Application Fee: <strong className="text-primary">{content.application_fee}</strong>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">You will be directed to payment after submitting this form.</p>
            </div>
            <div className="text-center">
              <button
                type="submit"
                disabled={sending || uploading}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-[hsl(354,68%,40%)] disabled:opacity-60"
              >
                <Upload className="h-4 w-4" /> {sending ? "Submitting..." : "Submit & Pay"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}

function Fieldset({ legend, children }) {
  return (
    <fieldset className="rounded-2xl border border-border bg-card p-7 shadow-sm sm:p-8">
      <legend className="px-3 text-lg font-bold text-primary">{legend}</legend>
      <div className="space-y-5">{children}</div>
    </fieldset>
  );
}
function Row({ children }) {
  return <div className="grid gap-5 sm:grid-cols-2">{children}</div>;
}
function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-foreground">{label}</span>
      {children}
    </label>
  );
}