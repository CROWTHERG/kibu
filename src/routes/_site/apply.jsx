import { createFileRoute, Link } from "@tanstack/react-router";
import { GraduationCap, UserPlus, LogIn, ArrowRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import { loadSiteData } from "@/lib/server-fns";
import { SectionHeading, IconChip, pageMeta } from "@/components/site-parts";

export const Route = createFileRoute("/_site/apply")({
  loader: () => loadSiteData(),
  head: () =>
    pageMeta({
      title: "Apply to KIBU | Student Admissions",
      description:
        "Start an application, create a student account, or log in to your KIBU student portal.",
      path: "/apply",
    }),
  component: ApplyPage,
});

function ApplyPage() {
  const { content } = Route.useLoaderData();
  const options = [
    { icon: GraduationCap, title: "Apply for Admission", text: "New here? Start your application to become a student of KIBU.", to: "/admission-form", label: "Apply Now" },
    { icon: UserPlus, title: "Sign Up", text: "Already admitted but don\u2019t have an account? Create one here.", to: "/register", label: "Sign Up" },
    { icon: LogIn, title: "Login", text: "Returning student? Access your dashboard and application status.", to: "/login", label: "Login" },
  ];

  return (
    <>
      <PageHero
        eyebrow="Get Started"
        title={content.apply_hero_title}
        subtitle={content.apply_hero_subtitle}
        image={content.hero_image}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="Begin Here" title="Choose an Option" subtitle={content.apply_intro} />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {options.map((o) => (
              <Link
                key={o.title}
                to={o.to}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-8 text-center shadow-sm transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
                <IconChip className="mx-auto">
                  <o.icon className="h-8 w-8" />
                </IconChip>
                <h3 className="mb-2 text-xl font-bold text-foreground">{o.title}</h3>
                <p className="mb-6 flex-1 text-muted-foreground">{o.text}</p>
                <span className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground transition-all group-hover:gap-3">
                  {o.label} <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}