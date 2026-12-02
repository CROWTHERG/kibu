import { createFileRoute } from "@tanstack/react-router";
import PageHero from "@/components/PageHero";
import { loadSiteData } from "@/lib/server-fns";
import { SectionHeading, Card, IconChip, pageMeta, CtaBand } from "@/components/site-parts";

export const Route = createFileRoute("/_site/academics")({
  loader: () => loadSiteData(),
  head: () =>
    pageMeta({
      title: "Academic Programs | KIBU",
      description:
        "Explore KIBU certificate, diploma, bachelor’s, master’s, and doctorate programs in biblical and ministry-focused studies.",
      path: "/academics",
    }),
  component: AcademicsPage,
});

const WHY = [
  { icon: "🌐", title: "Global Network", text: "Partnered with international institutions and ministries across the world." },
  { icon: "✅", title: "Accredited Programs", text: "Degrees recognized by global Christian accreditation bodies." },
  { icon: "📖", title: "Spirit-Filled Curriculum", text: "Balanced spiritual and academic training for effective ministry." },
  { icon: "📅", title: "Flexible Study Options", text: "Learn at your pace — online or on-campus." },
];

function DetailRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-3 border-b border-border/70 py-2 last:border-0 last:pb-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-semibold text-foreground">{value}</dd>
    </div>
  );
}

function AcademicsPage() {
  const { content, programs } = Route.useLoaderData();

  return (
    <>
      <PageHero
        eyebrow="Academics"
        title={content.academics_hero_title}
        subtitle={content.academics_hero_subtitle}
        image={content.hero_image}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-3xl text-center">
          <SectionHeading eyebrow="Our Programs" title="Academic Excellence with a Kingdom Focus" />
          <p className="text-lg leading-relaxed text-muted-foreground">{content.academics_intro}</p>
        </div>
      </section>

      <section className="bg-muted/40 py-16 sm:py-20">
        <div className="mx-auto grid w-[92%] max-w-[1200px] gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((p) => (
            <Card key={p.id} id={p.slug} className="flex flex-col scroll-mt-28">
              <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
              <IconChip>{p.emoji}</IconChip>
              <h3 className="mb-2 text-xl font-bold text-foreground">{p.title}</h3>
              <p className="mb-5 text-muted-foreground">{p.summary}</p>
              <dl className="mt-auto">
                <DetailRow label="Target Audience" value={p.audience} />
                <DetailRow label="Duration" value={p.duration} />
                <DetailRow label="Tuition" value={p.tuition} />
                <DetailRow label="Requirements" value={p.requirements} />
              </dl>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="The KIBU Advantage" title="Why Choose KIBU?" />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w, i) => (
              <Card key={i} className="text-center">
                <IconChip className="mx-auto">{w.icon}</IconChip>
                <h4 className="mb-2 text-lg font-bold text-foreground">{w.title}</h4>
                <p className="text-sm text-muted-foreground">{w.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Take the next step towards your calling"
        subtitle="Your journey of transformation starts here at KIBU."
        to="/apply"
        label="Apply Now"
      />
    </>
  );
}