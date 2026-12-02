import { Link } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site-config";

export const LOGO_URL = "/assets/logo.jpg";

const KEYWORDS =
  "KIBU, Kingdom International Bible University, Christian university, Christian higher education, theology, biblical studies, ministry, Nigeria";
const SOCIAL_IMAGE_URL = new URL(LOGO_URL, SITE_URL).href;

export function pageMeta({ title, description, path, index = true }) {
  const canonicalUrl = new URL(path, SITE_URL).href;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: index ? "index,follow" : "noindex,nofollow" },
      { property: "og:site_name", content: "Kingdom International Bible University" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { property: "og:image", content: SOCIAL_IMAGE_URL },
      { property: "og:image:alt", content: "Kingdom International Bible University crest" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: SOCIAL_IMAGE_URL },
      { name: "keywords", content: KEYWORDS },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
  };
}

export function noIndexHead(title) {
  return { meta: [{ title }, { name: "robots", content: "noindex,nofollow" }] };
}

export function SectionHeading({ eyebrow, title, subtitle, light, className = "" }) {
  return (
    <div className={`mx-auto mb-12 max-w-2xl text-center ${className}`}>
      {eyebrow && (
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-primary">{eyebrow}</p>
      )}
      <h2 className={`text-3xl font-extrabold sm:text-4xl ${light ? "text-white" : "text-foreground"}`}>
        {title}
      </h2>
      <div className="mx-auto mt-4 h-1.5 w-20 rounded-full bg-primary" />
      {subtitle && (
        <p className={`mt-5 text-base sm:text-lg ${light ? "text-white/85" : "text-muted-foreground"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function Card({ className = "", children, ...rest }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-border bg-card p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function IconChip({ children, className = "" }) {
  return (
    <div
      className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-2xl text-primary ${className}`}
    >
      {children}
    </div>
  );
}

export function CtaBand({ title, subtitle, to, label }) {
  return (
    <section className="relative overflow-hidden bg-primary py-16 text-center text-primary-foreground">
      <div className="mx-auto w-[92%] max-w-[800px]">
        <h2 className="text-2xl font-extrabold sm:text-3xl">{title}</h2>
        {subtitle && <p className="mx-auto mt-3 max-w-xl text-primary-foreground/85">{subtitle}</p>}
        <Link
          to={to}
          className="mt-7 inline-block rounded-full bg-white px-8 py-3.5 font-semibold text-primary shadow-lg transition-transform hover:scale-105"
        >
          {label}
        </Link>
      </div>
    </section>
  );
}