import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Mail, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useAuth } from "@/lib/AuthContext";
import { loginWithMfa } from "@/lib/authMfa";
import { Input } from "@/components/ui/input";
import PageHero from "@/components/PageHero";
import { loadSiteData } from "@/lib/server-fns";
import { submitAdmission } from "@/lib/portal-fns";
import { SectionHeading, pageMeta } from "@/components/site-parts";

export const Route = createFileRoute("/_site/admission-form")({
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
  const { user, isLoadingAuth } = useAuth();
  const submit = useServerFn(submitAdmission);
  const [form, setForm] = useState(EMPTY);
  const [passportUri, setPassportUri] = useState("");
  const [passportFile, setPassportFile] = useState(null);
  const [step, setStep] = useState("application");
  const [accountMode, setAccountMode] = useState("create");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPassportFile(file);
    setPassportUri("");
    setError("");
  };

  const startPayment = async () => {
    if (!passportFile && !passportUri) {
      setError("Please upload your passport photo.");
      setStep("application");
      return;
    }

    setError("");
    setSending(true);
    try {
      let fileUri = passportUri;
      if (!fileUri) {
        const upload = await base44.integrations.Core.UploadPrivateFile({ file: passportFile });
        fileUri = upload.file_uri;
        setPassportUri(fileUri);
      }

      const callbackUrl = new URL("/portal/payments", window.location.origin).toString();
      const result = await submit({
        data: { ...form, passport_uri: fileUri, callback_url: callbackUrl },
      });
      if (!result.authorization_url) throw new Error("Paystack did not return a checkout link.");
      window.location.assign(result.authorization_url);
    } catch (submitError) {
      setError(submitError?.message || "Could not start your application payment. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const continueFromApplication = async (e) => {
    e.preventDefault();
    if (!passportFile && !passportUri) {
      setError("Please upload your passport photo.");
      return;
    }

    setError("");
    if (user?.email) {
      setEmail(user.email);
      setStep("payment");
      await startPayment();
      return;
    }
    setStep("account");
  };

  const authenticate = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (accountMode === "create") {
        await base44.auth.register({ email, password });
        setOtpCode("");
        setStep("verification");
        return;
      }

      const result = await loginWithMfa(email, password);
      if (result.mfa_required) {
        throw new Error("This account requires an additional sign-in step. Please contact KIBU for help.");
      }
      setStep("payment");
      await startPayment();
    } catch (authError) {
      setError(authError?.message || "Could not authenticate your account. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const verifyEmail = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode });
      if (result?.mfa_required) {
        throw new Error("This account requires an additional sign-in step. Please contact KIBU for help.");
      }
      if (!result?.access_token) {
        throw new Error("Your email was verified, but sign-in could not be completed. Please sign in to continue.");
      }
      base44.auth.setToken(result.access_token);
      setStep("payment");
      await startPayment();
    } catch (verifyError) {
      setError(verifyError?.message || "Could not verify your email. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    setError("");
    setBusy(true);
    try {
      await base44.auth.resendOtp(email);
    } catch (resendError) {
      setError(resendError?.message || "Could not resend the verification code.");
    } finally {
      setBusy(false);
    }
  };

  const heading = step === "application"
    ? "Student Application Form"
    : step === "account"
      ? accountMode === "create" ? "Create Your Account" : "Sign In"
      : step === "verification"
        ? "Verify Your Email"
        : "Continue to Payment";
  const subtitle = step === "application"
    ? "Complete your application first. Next, connect it to an email account for payment and history."
    : step === "account"
      ? "Use the email you want connected to this application and its payment history."
      : step === "verification"
        ? `Enter the code Base44 sent to ${email} to finish creating your account.`
        : `Application and payment history will be connected to ${user?.email || email}.`;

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
            title={heading}
            subtitle={subtitle}
          />

          {step === "application" && (
            <form onSubmit={continueFromApplication} className="space-y-8">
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
                  <Field label="Phone Number *"><input type="tel" required value={form.phone} onChange={set("phone")} className="kibu-input" /></Field>
                </Row>
                <Field label="Home Address *"><input required value={form.address} onChange={set("address")} className="kibu-input" /></Field>
                <Field label="Upload Passport Photo *">
                  <input type="file" accept="image/*" onChange={onFile} className="kibu-input" />
                  {passportFile && (
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-green-600">
                      <CheckCircle2 className="h-4 w-4" /> {passportFile.name}
                    </span>
                  )}
                </Field>
              </Fieldset>

              <Fieldset legend="Program Details">
                <Field label="Program Applying For *">
                  <select required value={form.program} onChange={set("program")} className="kibu-input">
                    <option value="">Select Program</option>
                    {programs.map((p) => <option key={p.id} value={p.title}>{p.title}</option>)}
                  </select>
                </Field>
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
                <p className="mt-1 text-sm text-muted-foreground">You’ll create or sign in to an email account before paying.</p>
              </div>
              {error && <ErrorMessage>{error}</ErrorMessage>}
              <div className="text-center">
                <button
                  type="submit"
                  disabled={sending || isLoadingAuth}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-[hsl(354,68%,40%)] disabled:opacity-60"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {step === "account" && (
            <form onSubmit={authenticate} className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["create", "Create account"],
                  ["signin", "Already have an account?"],
                ].map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => { setAccountMode(mode); setError(""); }}
                    className={`rounded-lg border px-3 py-3 text-sm font-semibold transition-colors ${
                      accountMode === mode ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <Field label="Email">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
                </div>
              </Field>
              <Field label="Password">
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input type="password" autoComplete={accountMode === "create" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" required />
                </div>
              </Field>
              {accountMode === "create" && (
                <p className="text-sm text-muted-foreground">
                  Base44 requires a one-time email code to activate new email/password accounts.
                </p>
              )}
              {error && <ErrorMessage>{error}</ErrorMessage>}
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => { setStep("application"); setError(""); }} className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-6 py-3 font-semibold text-foreground">
                  <ArrowLeft className="h-4 w-4" /> Back to form
                </button>
                <button
                  type="submit"
                  disabled={busy || sending}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-60"
                >
                  {busy ? "Please wait..." : accountMode === "create" ? "Create account" : "Sign in"}
                </button>
              </div>
            </form>
          )}

          {step === "verification" && (
            <form onSubmit={verifyEmail} className="space-y-5">
              <p className="text-center text-sm text-muted-foreground">
                Enter the 6-digit code Base44 sent to <strong className="text-foreground">{email}</strong>.
              </p>
              <div className="flex justify-center">
                <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
                  <InputOTPGroup>
                    {[0, 1, 2, 3, 4, 5].map((index) => <InputOTPSlot key={index} index={index} />)}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              {error && <ErrorMessage>{error}</ErrorMessage>}
              <button type="submit" disabled={busy || otpCode.length < 6} className="w-full rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-60">
                {busy ? "Verifying..." : "Verify and continue to payment"}
              </button>
              <p className="text-center text-sm text-muted-foreground">
                Didn’t receive the code?{" "}
                <button type="button" disabled={busy} onClick={resendCode} className="font-semibold text-primary hover:underline disabled:opacity-60">
                  Resend
                </button>
              </p>
            </form>
          )}

          {step === "payment" && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-accent/50 p-6 text-center">
                <p className="text-lg text-foreground">
                  Application Fee: <strong className="text-primary">{content.application_fee}</strong>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Signed in as {user?.email || email}. Your application and payment will be linked to this email.
                </p>
              </div>
              {error && <ErrorMessage>{error}</ErrorMessage>}
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => setStep("application")} disabled={sending} className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-6 py-3 font-semibold text-foreground disabled:opacity-60">
                  <ArrowLeft className="h-4 w-4" /> Back to form
                </button>
                <button type="button" onClick={startPayment} disabled={sending} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-60">
                  <Upload className="h-4 w-4" /> {sending ? "Starting payment..." : "Continue to Paystack"}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function ErrorMessage({ children }) {
  return <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{children}</p>;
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