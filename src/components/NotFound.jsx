import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LOGO_URL } from "@/components/site-parts";

export function NotFound() {
  return (
    <main
      aria-labelledby="not-found-title"
      className="relative flex min-h-screen items-center overflow-hidden bg-background px-5 py-12 sm:px-8"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1fr_0.85fr]">
        <section>
          <Link to="/" className="mb-14 inline-flex items-center gap-3">
            <img src={LOGO_URL} alt="" className="h-12 w-auto" />
            <span className="text-xs font-bold uppercase leading-tight tracking-wide text-primary sm:text-sm">
              Kingdom International
              <br /> Bible University
            </span>
          </Link>

          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-primary">Error 404</p>
          <h1 id="not-found-title" className="max-w-xl text-4xl font-extrabold leading-tight sm:text-5xl">
            We can’t find that page.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
            The address may be misspelled, or the page may have moved. Let’s get you back on the right path.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full">
              <Link to="/">
                Go to homepage
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <Link to="/academics">
                <BookOpen aria-hidden="true" />
                Explore programs
              </Link>
            </Button>
          </div>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Go back
          </button>
        </section>

        <div aria-hidden="true" className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center">
          <div className="absolute inset-2 rounded-full border border-dashed border-primary/25" />
          <div className="absolute inset-12 rounded-full border border-primary/10" />
          <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-border bg-card shadow-2xl shadow-primary/10 sm:h-72 sm:w-72">
            <Compass className="h-36 w-36 text-primary/20 sm:h-40 sm:w-40" strokeWidth={1} />
            <div className="absolute flex h-24 w-24 flex-col items-center justify-center rounded-2xl border border-primary/10 bg-background shadow-lg">
              <span className="text-3xl font-extrabold leading-none text-primary">404</span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Lost?</span>
            </div>
          </div>
          <span className="absolute right-4 top-1/4 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground shadow-sm">
            Page not found
          </span>
          <span className="absolute bottom-1/4 left-0 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-md">
            Find your way home
          </span>
        </div>
      </div>
    </main>
  );
}
