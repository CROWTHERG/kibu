import { useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { LOGO_URL } from "@/components/site-parts";
import { cn } from "@/lib/utils";

export default function PortalShell({ nav, title, subtitle }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isActive = (item) => (item.exact ? pathname === item.to : pathname.startsWith(item.to));

  return (
    <div className="min-h-screen bg-muted/40 lg:flex">
      {open && (
        <button
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[hsl(354,62%,24%)] text-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/15 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <img src={LOGO_URL} alt="KIBU" className="h-9 w-auto rounded bg-white p-0.5" />
            <span className="text-xs font-bold uppercase leading-tight tracking-wider">{title}</span>
          </Link>
          <button
            onClick={() => setOpen(false)}
            className="rounded p-1 text-white/80 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                isActive(item)
                  ? "bg-white text-[hsl(354,62%,30%)]"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" /> {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/15 px-3 py-4">
          <Link
            to="/"
            className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" /> Back to website
          </Link>
          <button
            onClick={() => logout("/")}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
          <p className="mt-3 truncate px-3 text-xs text-white/50">{user?.email}</p>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-card/95 px-4 py-3 backdrop-blur sm:px-6">
          <button
            onClick={() => setOpen(true)}
            className="rounded-lg border border-border p-2 text-foreground hover:bg-muted lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground sm:text-base">{subtitle || title}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.full_name || user?.email}</p>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}