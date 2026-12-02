import { createFileRoute, redirect } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { LOGO_URL } from "@/components/site-parts";
import StudentRegistrationForm from "@/components/portal/StudentRegistrationForm";
import { getMyStudent } from "@/lib/portal-fns";
import { loadSiteData } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/onboarding")({
  ssr: false,
  loader: async () => {
    const [student, site] = await Promise.all([getMyStudent(), loadSiteData()]);
    if (student) throw redirect({ to: "/portal" });
    return { programs: site.programs.map((program) => program.title) };
  },
  head: () => ({ meta: [{ title: "Complete Registration – KIBU" }] }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const { programs } = Route.useLoaderData();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <img src={LOGO_URL} alt="KIBU" className="h-10 w-auto" />
            <div>
              <p className="text-sm font-bold text-foreground">Student Registration</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => logout("/")}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-semibold hover:bg-muted"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">Complete your registration</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account is created. Fill in your bio-data and choose your program to activate your student
            dashboard. No payment is required at this stage.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <StudentRegistrationForm programOptions={programs} email={user?.email} />
        </div>
      </main>
    </div>
  );
}