# KIBU Website

The site uses React 19, TanStack Start, and Vite. Public pages use local fallback content from `src/lib/site-data.js`; when connected, Base44 CMS data is used. Images are served from the existing `assets` folder mirrored to `public/assets`.

## Run locally

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. Public pages can be previewed without a Base44 connection.

## Base44 setup

Copy `.env.example` to `.env.local` if needed, then set `VITE_BASE44_APP_ID` and any app URL/functions settings provided by Base44. `.env.local` is ignored by Git. Restart the dev server after changing environment values.

Contact and admission form submissions, student accounts, and CMS-managed content require this project to be connected to its Base44 app. When connected, CMS data overrides the local fallback content. Signed-in students can register for courses, view published results and submit payment or program-upgrade requests. Admin users can manage students, courses, results, payments, upgrades, and portal settings. The schemas for these features are in `base44/entities/`.

The student portal's privileged mutations and Paystack payment initialization/verification run in the Base44 backend function at `base44/functions/portalActions/entry.js`, where Base44 provides service-role authorization. Configure the `PAYSTACK_SECRET_KEY` app secret in Base44; keep it out of `VITE_` variables. Deploy this function separately from the Vercel website with `base44 link --app-id "your-app-id"` (once per checkout) and `base44 functions deploy portalActions`. If the app uses Base44 Git Sync, sync the function from the supported `main` branch and publish it there; publishing the Vercel website alone does not deploy Base44 functions. See the [Base44 backend functions guide](https://docs.base44.com/developers/backend/resources/backend-functions/overview.md).

Applicants complete the admission form before creating or signing in to an account. New email/password accounts must verify their email with Base44 before payment; the authenticated email is used to link the application and payment history. The session is retained through Paystack checkout. Deploy changes to Base44 functions and entity schemas through the Base44 CLI or the Git Sync workflow.

## Build

```bash
npm run build
```

## Deploy to Vercel

Vercel sets `VERCEL=1` during builds, which selects Nitro's Vercel output. Use `npm run build` and do not override the output directory to `dist`; Nitro writes the Vercel Build Output API files to `.vercel/output`. Builds outside Vercel continue to use the Cloudflare Worker configuration.

Configure `VITE_BASE44_APP_ID` and `VITE_BASE44_APP_BASE_URL` in the Vercel project's environment settings (plus `VITE_BASE44_FUNCTIONS_VERSION` if your Base44 app provides it). The app base URL is needed to proxy `/api/apps` and `/api/app-logs`; Vercel builds fail if it is missing.

