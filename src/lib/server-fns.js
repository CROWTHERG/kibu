import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/site-config";
import { DEFAULT_SITE_DATA } from "@/lib/site-data";

const localStaffImages = new Map(DEFAULT_SITE_DATA.staff.map(({ name, image_url }) => [name, image_url]));
const localAffiliationImages = new Map(
  DEFAULT_SITE_DATA.affiliations.map(({ name, image_url }) => [name, image_url])
);

const getPublicDataClient = (context) => {
  if (import.meta.env.DEV && !getRequest().headers.has("Base44-App-Id")) return null;
  return context.getBase44();
};

// Load all editable site content + listings for public pages.
export const loadSiteData = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const b = getPublicDataClient(context);
  if (!b) return DEFAULT_SITE_DATA;
  const [contentPage, programsPage, staffPage, affPage] = await Promise.all([
    b.entities.SiteContent.filter({}, { limit: 200 }),
    b.entities.Program.filter({}, { sort: "order", limit: 50 }),
    b.entities.Staff.filter({}, { sort: "order", limit: 50 }),
    b.entities.Affiliation.filter({}, { sort: "order", limit: 50 }),
  ]);
  const content = { ...DEFAULT_SITE_DATA.content };
  for (const row of contentPage.items) content[row.key] = row.value;
  content.contact_phone = CONTACT_PHONE;
  content.contact_email = CONTACT_EMAIL;
  content.hero_image = DEFAULT_SITE_DATA.content.hero_image;
  content.home_slides = DEFAULT_SITE_DATA.content.home_slides;
  const staff = staffPage.items.length ? staffPage.items : DEFAULT_SITE_DATA.staff;
  const affiliations = affPage.items.length ? affPage.items : DEFAULT_SITE_DATA.affiliations;
  return {
    content,
    programs: programsPage.items,
    staff: staff.map((person) => ({
      ...person,
      image_url: person.image_url || localStaffImages.get(person.name),
    })),
    affiliations: affiliations.map((affiliation) => ({
      ...affiliation,
      image_url: affiliation.image_url || localAffiliationImages.get(affiliation.name),
    })),
  };
});

// Lightweight content for the site-wide header/footer (contact details + blurb).
export const loadFooterData = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const b = getPublicDataClient(context);
  if (!b) {
    const { contact_phone, contact_email, contact_address, footer_text } = DEFAULT_SITE_DATA.content;
    return { contact_phone, contact_email, contact_address, footer_text };
  }
  const page = await b.entities.SiteContent.filter(
    { key: { $in: ["contact_phone", "contact_email", "contact_address", "footer_text"] } },
    { limit: 20 }
  );
  const content = {};
  for (const r of page.items) content[r.key] = r.value;
  content.contact_phone = CONTACT_PHONE;
  content.contact_email = CONTACT_EMAIL;
  return content;
});

const ContactInput = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(120),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(4000),
});

export const submitContact = createServerFn({ method: "POST" })
  .validator(ContactInput)
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.ContactMessage.create(data);
    return { ok: true };
  });

// A logged-in student's own application (matched by email).
export const getMyApplication = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const email = context.user.email;
    const page = await context.getBase44().entities.Application.filter({ email }, { limit: 10 });
    return page.items[0] ?? null;
  });