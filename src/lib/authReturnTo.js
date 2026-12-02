// Post-auth destination, shared by the auth pages and the MCP consent page.
// Keep the check in one place — it is security-sensitive.
//
// Reads ?returnTo= (our pages) or the legacy ?from_url= parameter. A same-origin
// check alone is not enough: a value like "/.//evil.com" or "/\evil.com"
// parses same-origin but normalizes
// to a protocol-relative "//evil.com" when assigned to location.href, so the
// resolved path must start with exactly one "/" and contain no backslash.
//
// An auth page is never a destination: coming back to /reset-password?token=…
// would carry a live one-time credential through the login round-trip (and,
// into a provider's OAuth state), and the other three would just loop.
// `/oauth/consent` is a legitimate destination and is not in this set.
const AUTH_PAGES = new Set(["/login", "/register", "/forgot-password", "/reset-password"]);

export function safeReturnTo(search, fallback = "/") {
  if (typeof window === "undefined") return fallback;
  const params = new URLSearchParams(search ?? window.location.search);
  const raw = params.get("returnTo") || params.get("from_url");
  return raw ? sanitizeReturnTo(raw, fallback) : fallback;
}

export function sanitizeReturnTo(raw, fallback = "/") {
  if (!raw || typeof window === "undefined") return fallback;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    // Bootstrap params must never ride through a login round-trip and get
    // persisted into the fresh session. App-flow params (e.g. the consent ctx) stay.
    for (const p of ["access_token", "clear_access_token", "app_id", "app_base_url", "functions_version", "from_url", "returnTo"]) {
      url.searchParams.delete(p);
    }
    if (AUTH_PAGES.has(url.pathname.replace(/\/+$/, "") || "/")) return fallback;
    const path = url.pathname + url.search;
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return fallback;
    return path;
  } catch {
    return fallback;
  }
}

// The current page as a returnTo value: same rules as any other destination, so
// an auth page or a bootstrap param never becomes the way back.
export function currentPath() {
  if (typeof window === "undefined") return "/";
  return sanitizeReturnTo(window.location.pathname + window.location.search);
}

// `search` for a <Link> to an auth page that should come back to `returnTo`.
export function returnToSearch(returnTo) {
  return returnTo && returnTo !== "/" ? { returnTo } : {};
}
