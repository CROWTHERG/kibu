import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Menu, X, ChevronDown, Phone, Mail, MapPin } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { LOGO_URL } from "@/components/site-parts";
import { CONTACT_PHONE } from "@/lib/site-config";

const WHATSAPP_ICON_URL = `/assets/${encodeURIComponent("[CITYPNG.COM]Outline Whatsapp Wa Watsup Green Logo Icon Symbol Sign PNG - 800x800.png")}`;
const WHATSAPP_URL = `https://wa.me/${CONTACT_PHONE.replace(/\D/g, "")}`;

const NAV = [
  { label: "Home", to: "/" },
  {
    label: "About",
    to: "/about",
    children: [
      { label: "About KIBU", to: "/about", hash: "overview" },
      { label: "Vision & Mission", to: "/about", hash: "vision" },
      { label: "Leadership", to: "/about", hash: "leadership" },
      { label: "Accreditations", to: "/about", hash: "affiliations" },
    ],
  },
  {
    label: "Academics",
    to: "/academics",
    children: [
      { label: "Certificate", to: "/academics", hash: "certificate" },
      { label: "Diploma", to: "/academics", hash: "diploma" },
      { label: "Bachelor's", to: "/academics", hash: "bachelor" },
      { label: "Master's", to: "/academics", hash: "masters" },
      { label: "Doctorate", to: "/academics", hash: "doctorate" },
    ],
  },
  { label: "Admissions", to: "/admissions" },
  { label: "Contact", to: "/contact" },
];

export default function SiteLayout({ footerContent = {} }) {
  const location = useLocation();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [openDrop, setOpenDrop] = useState(null);

  useEffect(() => {
    setOpen(false);
    setOpenDrop(null);
  }, [location.pathname]);

  const isActive = (to) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top utility bar */}
      <div className="hidden bg-primary text-primary-foreground lg:block">
        <div className="mx-auto flex w-[92%] max-w-[1200px] items-center justify-between py-1.5 text-xs">
          <div className="flex items-center gap-6">
            {footerContent.contact_phone && (
              <a href={`tel:${footerContent.contact_phone}`} className="flex items-center gap-1.5 hover:text-white/80">
                <Phone className="h-3.5 w-3.5" /> {footerContent.contact_phone}
              </a>
            )}
            {footerContent.contact_email && (
              <a href={`mailto:${footerContent.contact_email}`} className="flex items-center gap-1.5 hover:text-white/80">
                <Mail className="h-3.5 w-3.5" /> {footerContent.contact_email}
              </a>
            )}
          </div>
          <span className="font-semibold tracking-wide">Accredited Christian Higher Education</span>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-border bg-card/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex w-[92%] max-w-[1200px] items-center justify-between py-3">
          <Link to="/" className="flex items-center gap-3">
            <img src={LOGO_URL} alt="KIBU Logo" className="h-12 w-auto" />
            <span className="text-xs font-bold uppercase leading-tight tracking-wide text-primary sm:text-sm">
              Kingdom International
              <br className="hidden sm:block" /> Bible University
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {NAV.map((item) =>
              item.children ? (
                <div key={item.label} className="group relative">
                  <Link
                    to={item.to}
                    className={`flex items-center gap-1 text-sm font-semibold transition-colors hover:text-primary ${
                      isActive(item.to) ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {item.label}
                    <ChevronDown className="h-3 w-3" />
                  </Link>
                  <div className="invisible absolute left-0 top-full w-52 -translate-y-1 flex-col rounded-xl border border-border bg-card py-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {item.children.map((c) => (
                      <Link
                        key={c.label}
                        to={c.to}
                        hash={c.hash}
                        className="block px-4 py-2 text-sm text-foreground transition-colors hover:bg-accent hover:text-primary"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`text-sm font-semibold transition-colors hover:text-primary ${
                    isActive(item.to) ? "text-primary" : "text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
            <Link
              to="/apply"
              className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md hover:bg-[hsl(354,68%,40%)]"
            >
              Apply
            </Link>
            {user && (
              <Link to="/dashboard" className="text-sm font-semibold text-foreground transition-colors hover:text-primary">
                My Dashboard
              </Link>
            )}
          </nav>

          <button
            className="rounded p-1 text-foreground lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <nav className="border-t border-border bg-card lg:hidden">
            <div className="mx-auto flex w-[92%] max-w-[1200px] flex-col py-2">
              {NAV.map((item) =>
                item.children ? (
                  <div key={item.label} className="border-b border-border py-1">
                    <button
                      className="flex w-full items-center justify-between py-2 text-sm font-semibold text-foreground"
                      onClick={() => setOpenDrop(openDrop === item.label ? null : item.label)}
                    >
                      {item.label}
                      <ChevronDown className={`h-4 w-4 transition-transform ${openDrop === item.label ? "rotate-180" : ""}`} />
                    </button>
                    {openDrop === item.label && (
                      <div className="pl-3">
                        {item.children.map((c) => (
                          <Link
                            key={c.label}
                            to={c.to}
                            hash={c.hash}
                            className="block py-1.5 text-sm text-muted-foreground hover:text-primary"
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`border-b border-border py-2.5 text-sm font-semibold hover:text-primary ${
                      isActive(item.to) ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              )}
              <Link to="/apply" className="mt-3 rounded-full bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground">
                Apply
              </Link>
              {user && (
                <Link to="/dashboard" className="mt-1 rounded-full border border-border px-4 py-2.5 text-center text-sm font-semibold text-foreground hover:text-primary">
                  My Dashboard
                </Link>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-primary text-primary-foreground">
        <div className="mx-auto w-[92%] max-w-[1200px] py-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5">
                <img src={LOGO_URL} alt="KIBU" className="h-12 w-auto rounded bg-white p-1" />
                <span className="text-sm font-bold uppercase leading-tight">Kingdom International Bible University</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-primary-foreground/80">
                {footerContent.footer_text ||
                  "Training Kingdom Ambassadors for global impact through accredited, Spirit-filled Christian higher education."}
              </p>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wide">Quick Links</h3>
              <ul className="space-y-2.5 text-sm text-primary-foreground/80">
                <li><Link to="/" className="hover:text-white">Home</Link></li>
                <li><Link to="/about" className="hover:text-white">About Us</Link></li>
                <li><Link to="/academics" className="hover:text-white">Academics</Link></li>
                <li><Link to="/admissions" className="hover:text-white">Admissions</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wide">Programs</h3>
              <ul className="space-y-2.5 text-sm text-primary-foreground/80">
                <li><Link to="/academics" hash="certificate" className="hover:text-white">Certificate</Link></li>
                <li><Link to="/academics" hash="diploma" className="hover:text-white">Diploma</Link></li>
                <li><Link to="/academics" hash="bachelor" className="hover:text-white">Bachelor's Degrees</Link></li>
                <li><Link to="/academics" hash="masters" className="hover:text-white">Master's Degrees</Link></li>
                <li><Link to="/academics" hash="doctorate" className="hover:text-white">Doctorate Degrees</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wide">Contact</h3>
              <ul className="space-y-2.5 text-sm text-primary-foreground/80">
                {footerContent.contact_phone && (
                  <li className="flex items-start gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0" /> {footerContent.contact_phone}</li>
                )}
                {footerContent.contact_email && (
                  <li className="flex items-start gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0" /> {footerContent.contact_email}</li>
                )}
                {footerContent.contact_address && (
                  <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {footerContent.contact_address}</li>
                )}
              </ul>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white transition-transform hover:scale-105"
              >
                <img src={WHATSAPP_ICON_URL} alt="" className="h-4 w-4 rounded-full bg-white p-0.5" /> Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="mt-12 border-t border-white/20 pt-6 text-center text-sm text-primary-foreground/70">
            &copy; {new Date().getFullYear()} Kingdom International Bible University. All rights reserved.
          </div>
        </div>
      </footer>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3.5 font-semibold text-white shadow-xl transition-transform hover:scale-105"
        aria-label="Chat with us on WhatsApp"
      >
        <img src={WHATSAPP_ICON_URL} alt="" className="h-5 w-5 rounded-full bg-white p-0.5" />
        <span className="hidden sm:inline">Chat with us</span>
      </a>
    </div>
  );
}