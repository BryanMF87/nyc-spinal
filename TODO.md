# Production-readiness to-do list

Findings from a codebase review on 2026-12-14. Items are grouped by priority and ordered within each group.

**Current focus (2026-12-16): migrating to Next.js.** Many items below are resolved by it. See [docs/NEXTJS_MIGRATION_PLAN.md](docs/NEXTJS_MIGRATION_PLAN.md), including its handoff checklist. "Verify" means the item comes from reading the code and still needs to be confirmed on the live site.

## P0: Fix before treating this as production

- [x] **Pick one canonical domain: `https://nyspinaldisorders.com`.** Done on `nextjs` (Phase 3): one `SITE_URL` setting drives canonical URLs, Open Graph tags, `sitemap.xml` and `robots.txt`. The old `public/robots.txt` (pointing at `spinaldisorders.com`) is deleted.
- [x] **Separate preview from production on Vercel.** Done 2026-12-14. One Vercel project: `main` builds `published` with the public token, and the `preview` branch builds `draft` with the preview token (branch-scoped variables). The Storyblok Visual Editor points at the preview branch. See the README section "Preview vs Production".
- [ ] **Add 404 and error handling.** Confirmed twice in practice on 2026-12-14. A draft "Contact Us" button with an empty Type crashed every page, because one bad blok blanks the whole page. A mistyped URL hangs on "Loading..." forever: the Storyblok client rejects with `{ status: 404 }`, `useStoryblok` doesn't catch it, and the story never arrives. Add a "Not found" state, a fallback for when the API is unreachable, and a per-blok error boundary. Folded into the Next.js migration. On `nextjs`: `not-found.js` and `error.js`, a per-blok error boundary (a notice in the Visual Editor, nothing for visitors, and a crashing published blok fails the build), and an editor-only notice for missing components.
- [x] **Verify that deep links survive a refresh on Vercel.** Verified 2026-12-15: `/conditions` and `/about-us` return 200. Vercel's Create React App preset already rewrites every path to `index.html`, so no `vercel.json` is needed.

## P1: SEO, performance, security

- [x] **Tell search engines not to index the preview deployment.** Done on `nextjs`: every build except one with `ALLOW_INDEXING=true` (the future GoDaddy deploy) sends `noindex` on each page and `Disallow: /` in `robots.txt`.
- [ ] **Keep the preview token out of the browser.** It's still in the `preview` deployment's JavaScript, and that deployment is public because Vercel Authentication was turned off so the Visual Editor iframe can load it. Fix: a Vercel serverless function holds the preview token and only returns draft content when the request carries a valid Storyblok editor signature (`_storyblok_tk`, as described in Storyblok's Visual Editor docs). This also comes with a Next.js migration.
- [ ] **Turn off the Storyblok live-editing script in published builds** (`bridge: version === "draft"` in `storyblokInit`). It's low impact, because the script only loads when the URL contains `_storyblok_tk`. Do it with the security headers.

- [ ] **Search and social crawlers see an empty page.** Everything is rendered in the browser, so the initial HTML is just `<div id="root">`. Google can render JavaScript, but slowly and unreliably, and link previews (iMessage, LinkedIn, Facebook) never run it. For a practice that depends on search traffic, this is the biggest architectural issue. Recommendation: migrate to **Next.js** with static generation and incremental revalidation, triggered by Storyblok publish webhooks. Storyblok has first-class Next.js support. A cheaper stopgap is build-time prerendering.
- [ ] **Move the heavy media out of git and out of `/public`.** About 157 MB is in `public/files` (MP3s from 17 to 36 MB each, MP4s, a 16 MB fee-schedule ZIP) and 42 MB in `public/images`. Upload these to Storyblok Assets, which has a CDN and an image service for resizing and WebP. Remove duplicates such as `AAOS.jpg`/`AAOS.webp` and `logo-headerOLD.png`.
- [ ] **Flash animations (`*.swf`) are played through Ruffle loaded from jsDelivr without a pinned version.** Each page load fetches whatever version is current on the CDN, which is a supply-chain and stability risk. Pin a version with an SRI hash, or better, convert the 9 animations to MP4 or WebM and drop Ruffle.
- [ ] **XSS risk in `TableSection`.** [src/storyblok/TableSection.jsx](src/storyblok/TableSection.jsx) passes CMS cell values to `dangerouslySetInnerHTML`. Sanitize them with DOMPurify, or render them as plain text or rich text.
- [ ] **Add security headers.** Partly done (Phase 5): `public/.htaccess` sets HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and `frame-ancestors` (self + `app.storyblok.com`) for GoDaddy, tested in CI against Apache. Still to do:
  - a full Content-Security-Policy, which needs an inventory of what the site loads (Ruffle, Iconify, Storyblok assets, the bridge script in the editor)
  - the same headers for the Vercel deployments, in `vercel.json` or `next.config.mjs` `headers()` (server mode only; static export ignores it)
- [ ] **Audit accessibility (WCAG 2.1 AA).** The site publishes an accessibility statement, and US healthcare sites are frequent ADA targets. Run Lighthouse and axe, then fix contrast, alt text, keyboard navigation in the header menus, and heading order.
- [ ] **Decide on analytics with HIPAA in mind.** If GA, Meta Pixel or similar is added, HHS guidance on tracking technologies on health sites applies, especially on appointment and condition pages. Choose a privacy-safe tool before adding any tracking.
- [ ] **Add error monitoring** (for example Sentry) and uptime checks, so a failed Storyblok fetch or a render crash in production gets noticed.

## P2: Code health and maintainability

- [x] **Images served at full upload size.** Done on `nextjs` (Phase 3): `src/lib/sb-image.js` resizes Storyblok images through Storyblok's image service, with `srcset`/`sizes` and lazy loading. Home went from 9.2 MB of images to 586 KB, About from 4.9 MB to 531 KB. It also fixed `../images/` paths that broke on the new trailing-slash URLs (condition pages and All Procedures).
- [ ] **`@storyblok/react` 5.4.4 → 5.4.23: tried and rolled back (2026-12-16).** It fixes no audit finding (the 3 remaining all come from the `postcss` copy inside Next 15), and its newer `@storyblok/js` adds a moderate `css-what` chain through `@storyblok/richtext`, which this site doesn't use. Revisit with the SDK v8 / Next 16 upgrade.

- [ ] **Local `next dev` doesn't work on this PC.** The browser runtime fails with `exports is not defined` inside Next.js itself, most likely because Windows Application Control blocks Next's native compiler (`@next/swc-win32-x64-msvc`) and forces the WebAssembly fallback. Production builds work locally (`npm run build && npx next start`), and so does Vercel. Options:
  - test through `next build` + `next start`, or through Vercel `nextjs` deployments
  - use a browser-based environment such as GitHub Codespaces for development
  - allow the binary, if your Windows security policy permits it (your decision; I won't change security settings)

- [x] **Remove the leftover debug logs.** Done on `nextjs` (2026-12-16).
- [x] **Fix the `Map.jsx` padding bug.** Done on `nextjs` (2026-12-16). The padding is now applied when an editor ticks the option.
- [ ] **Delete or replace the broken appointment form.** The `appointment_page` component is kept on `nextjs` because an unpublished draft story, "appointment", uses it. [src/pages/Appointment.jsx](src/pages/Appointment.jsx) posts to `/backend/appointment.php`, which doesn't exist on Vercel. However, no published story uses the `appointment_page` template (checked 2026-12-15), so the form can't be reached. If online booking is wanted later, it collects health information (PHI) and needs a HIPAA-appropriate handler: a vendor that has signed a BAA, or an embedded scheduling tool such as ZocDoc.
- [x] **Default viewport tag and titles.** Done on `nextjs`: Next.js adds the viewport tag to every page, and `generateMetadata` sets titles from the `seo` blok.
- [ ] **Finish migrating off the legacy page templates.** On `nextjs`, only 3 remain in `src/templates`: `AllConditions` and `AllProcedures` (used as the `conditions_page` and `procedures_page` bloks) and `Appointment` (the draft story). Rebuild them as regular bloks later.
- [x] **Delete the dead files that nothing imports:** Done on `nextjs` (2026-12-16), together with 18 unused legacy templates and the Create React App files.
- [x] **Clean up dependencies.** Done on `nextjs` (2026-12-16). Down to 9 runtime and 4 dev packages; `npm audit` went from 67 findings to 3, all from the PostCSS bundled inside Next.js 15, which Next.js 16 fixes.
- [ ] **Replace Create React App.** `react-scripts` is deprecated and unmaintained. **Decided: migrate to Next.js, using a static export for GoDaddy** (see docs/NEXTJS_MIGRATION_PLAN.md).
  - **`npm audit` (2026-12-15):** 67 findings (1 critical, 15 high). All of them are in build, test or dev-server tooling, or in unused packages; none are in code that ships to the browser. Decision: defer until the move off Create React App.
  - **Never run `npm audit fix --force`.** It would install `react-scripts@0.0.0` and break the build. Plain `npm audit fix` changes nothing.
  - **Optional interim mitigation:** add `HOST=localhost` to `.env.local`. The dev server currently accepts connections from the whole local network, and that is how the critical `websocket-driver` and high `webpack-dev-middleware` findings could be reached.
- [ ] **Tests and CI.** Partly done (Phase 5): `.github/workflows/site.yml` builds the export on every push and pull request, runs `scripts/smoke-test.mjs` (every published page exported, sitemap count, no tokens, no `../images` paths) and `scripts/apache-test.sh` (`.htaccess`, 404, redirects, headers). The failing `App.test.js` is gone. Still to do: component tests that render key bloks from fixture JSON (for example with Vitest).
- [ ] **Put the Storyblok content model under version control.** Pull the component schemas with the Storyblok CLI and generate TypeScript types, so code and CMS schema changes are reviewed together.
- [ ] **Repo hygiene.**
  - Untrack `.DS_Store`.
  - Delete the stale `readme.txt`, which describes dragging the build folder onto an FTP host.
  - Fix the README's reference to `StoryblokPage.js`.
  - Rename the `FeaturedDoctorCard.jsx/` folder and `AccordianGroup.jsx`, and fix "depreciating" to "deprecated".
  - Set a proper `theme_color` and `short_name` in `manifest.json`.
