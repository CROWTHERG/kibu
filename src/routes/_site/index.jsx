import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { loadSiteData } from "@/lib/server-fns";
import { SectionHeading, Card, IconChip, pageMeta } from "@/components/site-parts";

export const Route = createFileRoute("/_site/")({
  loader: () => loadSiteData(),
  head: () =>
    pageMeta({
      title: "KIBU – Kingdom International Bible University",
      description:
        "Kingdom International Bible University offers Christian higher education in theology, biblical studies, ministry, and leadership.",
      path: "/",
    }),
  component: HomePage,
});

function HomePage() {
  const { content, programs, affiliations } = Route.useLoaderData();
  const slides = (() => {
    try {
      return JSON.parse(content.home_slides || "[]");
    } catch {
      return [];
    }
  })();
  const affLogos = affiliations.filter((a) => a.type === "affiliation");
  const previewPrograms = programs.slice(0, 3);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), 4500);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[560px] items-center justify-center overflow-hidden py-24">
        {content.hero_image ? (
          <Image src={content.hero_image} fittingType="fill" className="absolute inset-0 h-full w-full" alt="KIBU campus" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#7a0a14] to-[#c82333]" />
        )}
        <div className="hero-overlay absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center text-white">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-white/90 sm:text-sm">
            Welcome to KIBU
          </p>
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl">
            {content.hero_heading}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/90 sm:text-xl">
            {content.hero_subtitle}
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/apply"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-primary shadow-lg transition-transform hover:scale-105"
            >
              Start Your Journey <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/academics"
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-white hover:text-primary"
            >
              Explore Programs
            </Link>
          </div>
        </div>
      </section>

      {/* Affiliations */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading
            eyebrow="Trusted & Accredited"
            title="Our Affiliations"
            subtitle={content.affiliations_intro}
          />
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12">
            {affLogos.map((a) => (
              <Image
                key={a.id}
                src={a.image_url}
                fittingType="fit"
                className="h-24 w-24 rounded-full object-cover transition-transform hover:scale-105"
                alt={a.name}
              />
            ))}
          </div>
        </div>
      </section>

      {/* About preview */}
      <section id="about" className="bg-muted/40 py-16 sm:py-20">
        <div className="mx-auto grid w-[92%] max-w-[1200px] items-center gap-12 md:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-primary">Who We Are</p>
            <h2 className="text-3xl font-extrabold text-foreground sm:text-4xl">About KIBU</h2>
            <div className="mt-4 h-1.5 w-20 rounded-full bg-primary" />
            <p className="mt-6 text-justify text-lg leading-relaxed text-muted-foreground">
              {content.about_preview}
            </p>
            <Link
              to="/about"
              className="mt-8 inline-flex items-center gap-2 rounded-full border-2 border-primary px-6 py-2.5 font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Learn More <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative mx-auto w-full max-w-[560px] overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
            <div className="h-[340px]">
              {slides[slide] && (
                <Image
                  key={slide}
                  src={slides[slide]}
                  fittingType="fill"
                  className="h-[340px] w-full animate-fade-slide object-cover"
                  alt={`KIBU ${slide + 1}`}
                />
              )}
            </div>
            {slides.length > 1 && (
              <>
                <button
                  onClick={() => setSlide((s) => (s - 1 + slides.length) % slides.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-primary/90 p-2.5 text-white shadow-lg transition-transform hover:scale-110"
                  aria-label="Previous"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setSlide((s) => (s + 1) % slides.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-primary/90 p-2.5 text-white shadow-lg transition-transform hover:scale-110"
                  aria-label="Next"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                  {slides.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setSlide(i)}
                      className={`h-2.5 rounded-full transition-all ${i === slide ? "w-6 bg-white" : "w-2.5 bg-white/50"}`}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="Academics" title="Our Programs" />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {previewPrograms.map((p) => (
              <Card key={p.id} className="flex flex-col">
                <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
                <IconChip>{p.emoji}</IconChip>
                <h3 className="mb-2 text-xl font-bold text-foreground">{p.title}</h3>
                <p className="mb-5 flex-1 text-muted-foreground">{p.summary}</p>
                <Link
                  to="/academics"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition-all hover:gap-2.5"
                >
                  Learn more <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/academics"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[hsl(354,68%,40%)]"
            >
              View All Programs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

    </>
  );
}