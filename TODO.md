# Production-readiness to-do list

Findings from a codebase review on 2026-12-14. Items are grouped by priority and ordered within each group. "Verify" means the item comes from reading the code and still needs to be confirmed on the live site.

## P0: Fix before treating this as production

- [ ] **The appointment form posts to an endpoint that doesn't exist.** [src/pages/Appointment.jsx](src/pages/Appointment.jsx) sends name, phone, email and condition to `/backend/appointment.php`, a leftover from the old PHP host. Vercel doesn't serve it, so every submission fails. The form also collects health information (PHI), so the replacement has to be HIPAA-appropriate: a serverless function that forwards to a vendor that has signed a BAA, or an embedded scheduling tool such as ZocDoc (`index.html` already has a commented-out ZocDoc widget). First confirm with the practice whether this page is still linked.
- [ ] **`public/index.html` has no `<meta name="viewport">` and no `<title>`.** The viewport tag is only added by the `seo` blok, so any page without that blok renders at desktop width on phones. Move the viewport tag and a default title into `index.html`, and delete the viewport line from `SEO.jsx`.
- [ ] **Pick one canonical domain.** The live site (on GoDaddy) is `https://nyspinaldisorders.com/`, and none of the domains in the code match it. Today there are three: `SEO.jsx` uses `https://www.nycspinaldisorders.com`, `robots.txt` uses `spinaldisorders.com`, and `generate-sitemap.mjs` uses a Vercel preview host with no `https://`, which makes every sitemap URL invalid. Put the domain in a single `REACT_APP_SITE_URL` env var and use it in all three places.
- [x] **Separate preview from production on Vercel.** Done 2026-12-14. One Vercel project: `main` builds `published` with the public token, and the `preview` branch builds `draft` with the preview token (branch-scoped variables). The Storyblok Visual Editor points at the preview branch. See the README section "Preview vs Production".
- [ ] **Add 404 and error handling.** When a slug doesn't exist, `useStoryblok` never returns a story, so the page shows "Loading..." indefinitely. Add a "Not found" state, a fallback when the API is unreachable, and a React error boundary so that one broken blok can't blank the whole page. (Verify.)
- [ ] **Verify that deep links survive a refresh on Vercel.** `BrowserRouter` needs every path to be rewritten to `index.html`. If `/conditions/sciatica` returns a 404 on reload, add a `vercel.json` rewrite.

## P1: SEO, performance, security

- [ ] **Tell search engines not to index the preview deployment.** Add `noindex` in draft builds (a meta tag, or an `X-Robots-Tag` header). Do this as part of the SEO work.
- [ ] **Keep the preview token out of the browser.** It's still in the `preview` deployment's JavaScript, and that deployment is public because Vercel Authentication was turned off so the Visual Editor iframe can load it. Fix: a Vercel serverless function holds the preview token and only returns draft content when the request carries a valid Storyblok editor signature (`_storyblok_tk`, as described in Storyblok's Visual Editor docs). This also comes with a Next.js migration.
- [ ] **Turn off the Storyblok live-editing script in published builds** (`bridge: version === "draft"` in `storyblokInit`). It's low impact, because the script only loads when the URL contains `_storyblok_tk`. Do it with the security headers.

- [ ] **Search and social crawlers see an empty page.** Everything is rendered in the browser, so the initial HTML is just `<div id="root">`. Google can render JavaScript, but slowly and unreliably, and link previews (iMessage, LinkedIn, Facebook) never run it. For a practice that depends on search traffic, this is the biggest architectural issue. Recommendation: migrate to **Next.js** with static generation and incremental revalidation, triggered by Storyblok publish webhooks. Storyblok has first-class Next.js support. A cheaper stopgap is build-time prerendering.
- [ ] **Move the heavy media out of git and out of `/public`.** About 157 MB is in `public/files` (MP3s from 17 to 36 MB each, MP4s, a 16 MB fee-schedule ZIP) and 42 MB in `public/images`. Upload these to Storyblok Assets, which has a CDN and an image service for resizing and WebP. Remove duplicates such as `AAOS.jpg`/`AAOS.webp` and `logo-headerOLD.png`.
- [ ] **Flash animations (`*.swf`) are played through Ruffle loaded from jsDelivr without a pinned version.** Each page load fetches whatever version is current on the CDN, which is a supply-chain and stability risk. Pin a version with an SRI hash, or better, convert the 9 animations to MP4 or WebM and drop Ruffle.
- [ ] **XSS risk in `TableSection`.** [src/storyblok/TableSection.jsx](src/storyblok/TableSection.jsx) passes CMS cell values to `dangerouslySetInnerHTML`. Sanitize them with DOMPurify, or render them as plain text or rich text.
- [ ] **Add security headers** in `vercel.json`: Content-Security-Policy, HSTS, X-Content-Type-Options, Referrer-Policy and frame-ancestors. Keep `app.storyblok.com` allowed to frame the preview deployment.
- [ ] **Audit accessibility (WCAG 2.1 AA).** The site publishes an accessibility statement, and US healthcare sites are frequent ADA targets. Run Lighthouse and axe, then fix contrast, alt text, keyboard navigation in the header menus, and heading order.
- [ ] **Decide on analytics with HIPAA in mind.** If GA, Meta Pixel or similar is added, HHS guidance on tracking technologies on health sites applies, especially on appointment and condition pages. Choose a privacy-safe tool before adding any tracking.
- [ ] **Add error monitoring** (for example Sentry) and uptime checks, so a failed Storyblok fetch or a render crash in production gets noticed.

## P2: Code health and maintainability

- [ ] **Remove the leftover debug logs.** [src/storyblok/FooterLink.jsx:8](src/storyblok/FooterLink.jsx#L8) logs on every render; there are others in `Appointment.jsx`, `GotYourBack.jsx` and `OurPhysicians.jsx`.
- [ ] **Fix the `Map.jsx` padding bug.** `paddingClass[blok.padding]` indexes into a string, so the padding is never applied ([src/storyblok/Map.jsx](src/storyblok/Map.jsx)).
- [ ] **Migrate off the legacy page templates.** 19 `*_page` and template components in `src/pages` hold hard-coded content and are marked "depreciating" in `index.js`. Rebuild those stories with `page` + bloks in Storyblok, then delete the components and their entries in the component map.
- [ ] **Delete the dead files that nothing imports:** `src/pages/{CommonDiagnoses, DiscReplacementShah, EducationCredentials, Home, HomePreview, LegalDisclaimer, MediaInterviews, MeetDrTindel, NeelShahPublications, Publications, SpineSpecialties}.jsx`, `src/components/{Header, Footer, RufflePlayer}.jsx`, `src/components/postProcess.js`, `src/storyblok/{BookExcerpt, IconPlusText, ImageCardShort}.jsx` and `src/logo.svg`.
- [ ] **Clean up dependencies.**
  - Unused, so remove: `@shadcn/ui`, `framer-motion`, `class-variance-authority`, `clsx`, `tailwind-merge`, `prop-types`, `tailwindcss-animate`, `@storyblok/richtext`, `@types/three` and `cra-template`.
  - In the wrong section: `@iconify/react` is used at runtime but listed in devDependencies, and `dotenv` is build-only but listed in dependencies.
  - Version mismatch: `react` is 18.3.1 but `react-dom` is 18.2.0.
  - Conflict: the standalone `jest` 27 duplicates the Jest that react-scripts bundles.
- [ ] **Replace Create React App.** `react-scripts` is deprecated and unmaintained, and most of the 73 `npm audit` findings come from its build toolchain. This is solved by the Next.js migration above, or by Vite if SSR isn't pursued.
- [ ] **Tests and CI.** Delete or replace the failing default `App.test.js`. Add smoke tests that render key bloks from fixture JSON, then add a GitHub Actions workflow that runs the build and tests on every PR.
- [ ] **Put the Storyblok content model under version control.** Pull the component schemas with the Storyblok CLI and generate TypeScript types, so code and CMS schema changes are reviewed together.
- [ ] **Repo hygiene.**
  - Untrack `.DS_Store`.
  - Delete the stale `readme.txt`, which describes dragging the build folder onto an FTP host.
  - Fix the README's reference to `StoryblokPage.js`.
  - Rename the `FeaturedDoctorCard.jsx/` folder and `AccordianGroup.jsx`, and fix "depreciating" to "deprecated".
  - Set a proper `theme_color` and `short_name` in `manifest.json`.
