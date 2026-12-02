import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { toast } from "sonner";
import PageHero from "@/components/PageHero";
import { loadSiteData, submitContact } from "@/lib/server-fns";
import { SectionHeading, Card, IconChip, pageMeta } from "@/components/site-parts";

export const Route = createFileRoute("/_site/contact")({
  loader: () => loadSiteData(),
  head: () =>
    pageMeta({
      title: "Contact KIBU | Kingdom International Bible University",
      description:
        "Contact KIBU for information about admissions, academic programs, and student support.",
      path: "/contact",
    }),
  component: ContactPage,
});

function ContactPage() {
  const { content } = Route.useLoaderData();
  const submit = useServerFn(submitContact);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await submit({ data: form });
      toast.success("Message sent successfully!");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      toast.error("Error sending message. Try again.");
    } finally {
      setSending(false);
    }
  };

  const cards = [
    { icon: Phone, title: "Phone", value: content.contact_phone },
    { icon: Mail, title: "Email", value: content.contact_email },
    { icon: MapPin, title: "Address", value: content.contact_address },
    { icon: Clock, title: "Office Hours", value: content.contact_hours },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={content.contact_hero_title}
        subtitle={content.contact_hero_subtitle}
        image={content.hero_image}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="Reach Out" title="Get in Touch" subtitle="We'd love to hear from you. Reach us through any of the channels below." />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c, i) => (
              <Card key={i} className="text-center">
                <IconChip className="mx-auto">
                  <c.icon className="h-8 w-8" />
                </IconChip>
                <h3 className="mb-1 text-lg font-bold text-foreground">{c.title}</h3>
                <p className="text-sm text-muted-foreground">{c.value}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/40 py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-3xl">
          <SectionHeading eyebrow="Questions?" title="Send Us a Message" />
          <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-7 shadow-sm sm:p-9">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full Name">
                <input required value={form.name} onChange={set("name")} className="kibu-input" placeholder="Enter your name" />
              </Field>
              <Field label="Email Address">
                <input type="email" required value={form.email} onChange={set("email")} className="kibu-input" placeholder="Enter your email" />
              </Field>
            </div>
            <Field label="Subject">
              <input required value={form.subject} onChange={set("subject")} className="kibu-input" placeholder="Enter subject" />
            </Field>
            <Field label="Message">
              <textarea required rows={5} value={form.message} onChange={set("message")} className="kibu-input resize-none" placeholder="Type your message" />
            </Field>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-[hsl(354,68%,40%)] disabled:opacity-60"
            >
              <Send className="h-4 w-4" /> {sending ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-[92%] max-w-[1200px]">
          <SectionHeading eyebrow="Find Us" title="Our Location" />
          <div className="overflow-hidden rounded-2xl border border-border shadow-md">
            <iframe
              title="KIBU Location"
              src="https://www.google.com/maps?q=Lagos,Nigeria&output=embed"
              width="100%"
              height="400"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-foreground">{label}</span>
      {children}
    </label>
  );
}