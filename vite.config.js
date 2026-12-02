import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import base44 from "@base44/vite-plugin";
import { cloudflare } from "@cloudflare/vite-plugin";
import { nitro } from "nitro/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// Every runtime dependency is bundled at startup, for the browser and the SSR worker: one first imported
// mid-session makes Vite re-bundle, and a page rendered meanwhile on the server loads a second React.
// Not listed: React itself, the TanStack Start/Router framework (its plugin bundles it) and build-time plugins.
const NOT_PREBUNDLED = new Set(["react", "react-dom", "@base44/vite-plugin", "@tanstack/react-start", "@tanstack/react-router", "@tanstack/react-router-ssr-query", "tailwindcss-animate"]);
const { dependencies } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const vercelWorkerCompat = fileURLToPath(new URL("./src/lib/vercel-worker-compat.js", import.meta.url));
// The SDK's realtime transports: not direct dependencies, but app code importing one would otherwise be a new one.
const SDK_TRANSPORTS = ["partysocket", "socket.io-client"];
const PREBUNDLE = [...Object.keys(dependencies).filter((name) => !NOT_PREBUNDLED.has(name)), ...SDK_TRANSPORTS];
// In dev the browser otherwise fetches the router as ~100 separate files after the load event, delaying hydration
// by seconds behind the preview proxy. Browser only, and every browser entry point of the router, so one copy loads
// (templates/tests/tanstack-dev-router checks it).
const BROWSER_PREBUNDLE = [
  "@tanstack/react-router", "@tanstack/react-router/ssr/client", "@tanstack/router-core", "@tanstack/router-core/isServer",
  "@tanstack/router-core/ssr/client",
  "@tanstack/router-core/scroll-restoration-script", "@tanstack/history", "@tanstack/start-fn-stubs",
  "seroval", "seroval-plugins/web", "cookie-es",
];

export default defineConfig(({ mode }) => {
  const isVercel = process.env.VERCEL === "1";
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const base44AppBaseUrl = (process.env.VITE_BASE44_APP_BASE_URL || env.VITE_BASE44_APP_BASE_URL || "").replace(/\/+$/, "");

  if (isVercel && !base44AppBaseUrl) {
    throw new Error("VITE_BASE44_APP_BASE_URL must be set in Vercel to proxy Base44 API requests.");
  }

  return {
    resolve: {
      // Base44 error reporting uses Cloudflare Worker APIs; map those to Vercel equivalents in Vercel builds.
      alias: isVercel ? { "cloudflare:workers": vercelWorkerCompat } : {},
    },
    optimizeDeps: { include: [...PREBUNDLE, ...BROWSER_PREBUNDLE] },
    ...(isVercel
      ? {}
      : {
          environments: {
            ssr: {
              optimizeDeps: { include: PREBUNDLE },
              // Source maps for the Worker only, never served: they let Base44 point an error's stack at the app's own
              // files. Without the sources, so the app's code isn't copied into them. The browser build gets none.
              build: { sourcemap: true, rolldownOptions: { output: { sourcemapExcludeSources: true } } },
            },
          },
        }),
    plugins: [
      base44({
        hmrNotifier: true,
        navigationNotifier: true,
        analyticsTracker: true,
        visualEditAgent: true,
      }),
      ...(isVercel
        ? [
            tanstackStart({ srcDirectory: "src" }),
            nitro({
              preset: "vercel",
              routeRules: base44AppBaseUrl
                ? {
                    "/api/apps/**": { proxy: `${base44AppBaseUrl}/api/apps/**` },
                    "/api/app-logs/**": { proxy: `${base44AppBaseUrl}/api/app-logs/**` },
                  }
                : {},
            }),
          ]
        : [
            // No inspector: a restarted dev server would race the old one for port 9229 and crash.
            cloudflare({ viteEnvironment: { name: "ssr" }, inspectorPort: false }),
            tanstackStart({ srcDirectory: "src" }),
          ]),
      react(),
    ],
  };
});
