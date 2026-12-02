import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import PageHero from "@/components/PageHero";
import { Image } from "@/components/ui/image";
import { loadSiteData } from "@/lib/server-fns";
import { SectionHeading, Card, IconChip, pageMeta, CtaBand } from "@/components/site-parts";

export const Route = createFileRoute("/_site/about")({
  loader: () => loadSiteData(),
  head: () =>
    pageMeta({
      title: "About KIBU | Kingdom International Bible University",
      description:
        "Learn about KIBU’s mission, values, leadership, and commitment to Christian higher education and ministry preparation.",
      path: "/about",
    }),
  component: AboutPage,
});

function PersonCard({ person, tall }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
      <div className={`overflow-hidden ${tall ? "h-80" : "h-72"}`}>
        <Image
          src={person.image_url}
          fittingType="fill"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          alt={person.name}
        />
      </div>
      <div className="p-6 text-center">
        <h3 className="text-lg font-bold text-foreground">{person.name}</h3>
        <p className="text-sm font-semibold text-primary">{person.role}</p>
        {person.qualifications && (
          <p className="mt-1 text-xs text-muted-foreground">{person.qualifications}</p>
        )}
      </div>
    </div>
  );
}

function AboutPage() {
  const { content, staff, affiliations } = Route.useLoaderData();
  const leaders = staff.filter((s) => s.group === "leadership");
  const lecturers = staff.filter((s) => s.group === "staff");
  const certificates = affiliations.filter((a) => a.type === "certificate");
  const values = (content.core_values || "").split("\n").filter(Boolean);

  return (
    <>
      <PageHero
        eyebrow="About KIBU"
        title={content.about_hero_title}
        subtitle={content.about_hero_subtitle}
        image={content.hero_image}
      />

      <section id="overview" className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-3xl">
          <SectionHeading eyebrow="Introduction" title="Who We Are" />
          <p className="text-center text-lg leading-relaxed text-muted-foreground">
            {content.about_overview}
          </p>
        </div>
      </section>

      <section id="vision" className="bg-muted/40 py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="Our Foundation" title="Vision & Mission" />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="text-center">
              <IconChip className="mx-auto">🎯</IconChip>
              <h3 className="mb-3 text-xl font-bold text-foreground">Our Vision</h3>
              <p className="text-muted-foreground">{content.vision_text}</p>
            </Card>
            <Card className="text-center">
              <IconChip className="mx-auto">🚀</IconChip>
              <h3 className="mb-3 text-xl font-bold text-foreground">Our Mission</h3>
              <p className="text-muted-foreground">{content.mission_text}</p>
            </Card>
            <Card className="text-center">
              <IconChip className="mx-auto">💎</IconChip>
              <h3 className="mb-3 text-xl font-bold text-foreground">Core Values</h3>
              <ul className="mt-2 space-y-2 text-left text-muted-foreground">
                {values.map((v, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {v}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      <section id="leadership" className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="Guiding Lights" title="Our Leadership" />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {leaders.map((l) => (
              <PersonCard key={l.id} person={l} tall />
            ))}
          </div>
        </div>
      </section>

      <section id="lecturers" className="bg-muted/40 py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="Our Team" title="Meet Our Staff" />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {lecturers.map((l) => (
              <PersonCard key={l.id} person={l} />
            ))}
          </div>
        </div>
      </section>

      <section id="affiliations" className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="Recognition" title="Accreditations" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {certificates.map((c) => (
              <Image
                key={c.id}
                src={c.image_url}
                fittingType="fit"
                className="w-full rounded-2xl border border-border bg-white object-contain p-3 shadow-sm transition-transform hover:scale-105"
                alt={c.name}
              />
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Ready to answer the call?"
        subtitle="Join a community committed to academic excellence and spiritual depth."
        to="/apply"
        label="Apply Now"
      />
    </>
  );
}