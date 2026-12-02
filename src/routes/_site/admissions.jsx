import { createFileRoute } from "@tanstack/react-router";
import PageHero from "@/components/PageHero";
import { loadSiteData } from "@/lib/server-fns";
import { SectionHeading, Card, pageMeta, CtaBand } from "@/components/site-parts";

export const Route = createFileRoute("/_site/admissions")({
  loader: () => loadSiteData(),
  head: () =>
    pageMeta({
      title: "Admissions | KIBU",
      description:
        "Learn about KIBU admissions, program requirements, and how to apply for Christian higher education.",
      path: "/admissions",
    }),
  component: AdmissionsPage,
});

const STEPS = [
  { icon: "📞", title: "Inquiry", text: "Reach out to our admissions office to learn about programs and requirements." },
  { icon: "📝", title: "Application", text: "Complete the online application form with your personal and academic details." },
  { icon: "🔍", title: "Review", text: "Our admissions team reviews your application and supporting documents." },
  { icon: "🎓", title: "Enrollment", text: "Upon acceptance, complete enrollment and begin your journey at KIBU." },
];

function AdmissionsPage() {
  const { content } = Route.useLoaderData();

  return (
    <>
      <PageHero
        eyebrow="Admissions"
        title={content.admissions_hero_title}
        subtitle={content.admissions_hero_subtitle}
        image={content.hero_image}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-3xl text-center">
          <SectionHeading eyebrow="Welcome" title="Admissions at KIBU" />
          <p className="text-lg leading-relaxed text-muted-foreground">{content.admissions_welcome}</p>
        </div>
      </section>

      <section className="bg-muted/40 py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="How to Join" title="Our Admission Process" />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Card key={i} className="text-center">
                <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-extrabold text-primary-foreground shadow-md">
                  {i + 1}
                </div>
                <h3 className="mb-2 text-lg font-bold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Ready to apply?"
        subtitle={`Start your application today and take the first step toward your calling. Application fee: ${content.application_fee}.`}
        to="/admission-form"
        label="Apply Now"
      />
    </>
  );
}