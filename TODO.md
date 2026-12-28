# Production-readiness to-do list

Findings from a codebase review on 2026-12-14. Items are grouped by priority and ordered within each group.

**Current focus (2026-12-16): migrating to Next.js.** Many items below are resolved by it. See [docs/NEXTJS_MIGRATION_PLAN.md](docs/NEXTJS_MIGRATION_PLAN.md), including its handoff checklist. "Verify" means the item comes from reading the code and still needs to be confirmed on the live site.

## P0: Fix before treating this as production

- [x] **Pick one canonical domain: `https://nyspinaldisorders.com`.** Done in the Next.js migration (Phase 3): one `SITE_URL` setting drives canonical URLs, Open Graph tags, `sitemap.xml` and `robots.txt`. The old `public/robots.txt` (pointing at `spinaldisorders.com`) is deleted.
- [x] **Separate preview from production on Vercel.** Done 2026-12-14. One Vercel project: `main` builds `published` with the public token, and the `preview` branch builds `draft` with the preview token (branch-scoped variables). The Storyblok Visual Editor points at the preview branch. See the README section "Preview vs Production".
- [x] **404 and error handling.** Done in the Next.js migration (2026-12-16): `BlokErrorBoundary` wraps every blok (a notice in the editor, nothing for visitors), `not-found.js` returns a real 404 with Home, Contact and the phone number, `error.js` adds "Try again", and the editor shows a notice for unregistered bloks.
- [x] **Verify that deep links survive a refresh on Vercel.** Verified 2026-12-15: `/conditions` and `/about-us` return 200. Vercel's Create React App preset already rewrites every path to `index.html`, so no `vercel.json` is needed.

## P1: SEO, performance, security

- [x] **Tell search engines not to index the preview deployment.** Done in the Next.js migration: every build except one with `ALLOW_INDEXING=true` (the future GoDaddy deploy) sends `noindex` on each page and `Disallow: /` in `robots.txt`.
- [x] **Keep the preview token out of the browser.** Done (2026-12-16): tokens are server-only (`STORYBLOK_*`, no `NEXT_PUBLIC_`). Drafts are served only to requests with a valid Storyblok editor signature, and CI fails if a token appears in the output.
- [x] **Storyblok live-editing script in published builds.** Resolved (2026-12-16): `@storyblok/js` only loads the bridge script when the URL contains `_storyblok_tk`, which is inside the Visual Editor only. Visitors never download it, and on the static `main` build the editor can't get drafts either.

- [x] **Search and social crawlers see an empty page.** Done (2026-12-16): every page is pre-rendered HTML, with titles, descriptions, canonical URLs and Open Graph tags from the `seo` blok.
- [x] **Heavy media out of git (2026-12-17/18).** `public/` went from 198 MB to 2.8 MB; all assets now live in this Storyblok space (copied from the original space, which had held every file). `feeschedule.zip` (a 15 MB zip holding a 1.17 GB machine-readable JSON fee schedule) waited for this space to be verified, because Storyblok only accepts .zip files in a verified space. Copied on 2026-12-28 once it was verified (byte size matches), and the Insurance & Forms link now points at it (published, English only). Nothing on the site loads from the original space now.
- [x] **Flash animations replaced (2026-12-18).** The 9 SWFs (Ruffle from jsDelivr, unpinned) became click-to-play MP4s (1.9 MB in total) in `media_block`, converted on GitHub Actions by `.github/workflows/convert-animations.yml` (Ruffle 0.8.0, pinned, offline). Ruffle is gone from the site; `ruffle_player` is in the depreciated folder.
- [x] **XSS risk in `TableSection`.** Fixed (2026-12-16): body cells are rendered as plain text (React escapes them) instead of `dangerouslySetInnerHTML`, and a row without cells no longer crashes the blok. No cell in Storyblok used HTML (134 cells, all plain text). A hostile `<img onerror>` cell now renders as text; the old code injected it as HTML.
- [ ] **Security headers / Content Security Policy: phase 1 (report-only) shipped 2026-12-18.** One source, `security-headers.mjs`, generates `.htaccess` (GoDaddy) and `vercel.json` (stand-in); `next.config.mjs` covers the preview. CI enforces the policy and fails on violations (tested by deliberately removing Iconify). **Phase 2:** after a clean week plus one Visual Editor session with DevTools open, set `ENFORCE = true` and regenerate. See docs/CSP.md.
- [x] **Accessibility (WCAG 2.1 AA).** All audit phases done (2026-12-16/18): Phase A/A2 code fixes, Phase B manual checks (reflow fix, map focus ring, card contrast), Phase C content (transcripts for all interviews, captions for the video, Flash replaced by MP4). 0 WCAG A/AA failures and no scan exceptions; CI and the nightly run enforce it. Only the accessibility statement remains, and it waits for the client's law team (see below).
- [ ] **Decide on analytics with HIPAA in mind.** If GA, Meta Pixel or similar is added, HHS guidance on tracking technologies on health sites applies, especially on appointment and condition pages. Choose a privacy-safe tool before adding any tracking.
- [ ] **Add error monitoring** (for example Sentry) and uptime checks, so a failed Storyblok fetch or a render crash in production gets noticed.

## P2: Code health and maintainability

- [x] **Spanish content unpublished (2026-12-18).** Independent language publishing is on in Storyblok; all 86 published stories have English published and Spanish unpublished (checked story by story). Unpublishing a language leaves English published, which was tested on a throwaway story. The site requests English only.

- [x] **Home page SEO (2026-12-18).** Title, description, social titles and descriptions, author and keywords now describe the practice (they were copied from Dr. Shah's page). The wrong-domain `canonical_url` is cleared on Home and About, and no other story sets one. Spanish copies of the old values remain, but Spanish is unpublished everywhere (see below).
- [x] **Footer "Sitemap" link** pointed to `nyspinaldisorders.com/api/sitemap.xml` (404); now `/sitemap.xml` (published 2026-12-18).
- [ ] **Accessibility statement:** do not change without the client's law team. See docs/handoff/ACCESSIBILITY_STATEMENT_REVIEW.md and the handoff checklist in docs/NEXTJS_MIGRATION_PLAN.md.

- [ ] **Storyblok content model audit and clean-up (Phases 1–6 done 2026-12-23).** Plan, decisions and progress in docs/STORYBLOK_CONTENT_AUDIT.md:
  - [x] the general Section block (`section_wrapper`) replaced by purpose-built section blocks on all 19 pages, then deleted
  - [x] unused and merged blocks deleted; `basic_card` renamed to `card`
  - [x] Phase 6: labels on every section, four folders with allow-lists, display names, preview text, help text, thumbnails, Global settings content type
  - [x] `global-settings` story converted to the Global settings type (2026-12-24)
  - [x] section headers stay as they are, no flattening (decided 2026-12-28)
  - [x] FAQ item and Accordion item stay in Elements (decided 2026-12-28, after a same-day try with a separate folder)
  - [x] the two listing blocks (`conditions_page`, `procedures_page`) replaced by Hero banner + Story list, which lists every published condition or procedure on its own (2026-12-28). All Conditions went from 8 to 36 conditions.
  - [x] block thumbnail script in the repo: `npm run thumbnails` (2026-12-28)

- [ ] **Condition and procedure pages can't be clicked in the Visual Editor.** Their templates (`ConditionTemplate.jsx`, `ProcedureTemplate.jsx`) render the content type's fields directly and have no `storyblokEditable` markers, so clicking the preview selects nothing on these 64 pages (editing in the side panel works). Add the markers to the template's root and field areas.

- [x] **Images served at full upload size.** Done in the Next.js migration (Phase 3): `src/lib/sb-image.js` resizes Storyblok images through Storyblok's image service, with `srcset`/`sizes` and lazy loading. Home went from 9.2 MB of images to 586 KB, About from 4.9 MB to 531 KB. It also fixed `../images/` paths that broke on the new trailing-slash URLs (condition pages and All Procedures).
- [ ] **`@storyblok/react` 5.4.4 → 5.4.23: tried and rolled back (2026-12-16).** It fixes no audit finding (the 3 remaining all come from the `postcss` copy inside Next 15), and its newer `@storyblok/js` adds a moderate `css-what` chain through `@storyblok/richtext`, which this site doesn't use. Revisit with the SDK v8 / Next 16 upgrade.

- [x] **Local `next dev` on this PC.** Resolved (2026-12-16): `npm.cmd run dev` works, with HTTPS on 3010 for the Visual Editor and hot reload. Windows Application Control only blocks Next's native compiler when it's launched through the plain `npm` shim (for example from Git Bash). `npm run local` remains for checking the production build.

- [x] **Remove the leftover debug logs.** Done in the Next.js migration (2026-12-16).
- [x] **Fix the `Map.jsx` padding bug.** Done in the Next.js migration (2026-12-16). The padding is now applied when an editor ticks the option.
- [ ] **Delete or replace the broken appointment form.** The `appointment_page` component is kept because an unpublished draft story, "appointment", uses it. [src/pages/Appointment.jsx](src/pages/Appointment.jsx) posts to `/backend/appointment.php`, which doesn't exist on Vercel. However, no published story uses the `appointment_page` template (checked 2026-12-15), so the form can't be reached. If online booking is wanted later, it collects health information (PHI) and needs a HIPAA-appropriate handler: a vendor that has signed a BAA, or an embedded scheduling tool such as ZocDoc.
- [x] **Default viewport tag and titles.** Done in the Next.js migration: Next.js adds the viewport tag to every page, and `generateMetadata` sets titles from the `seo` blok.
- [ ] **Finish migrating off the legacy page templates.** `AllConditions` and `AllProcedures` were replaced by the Story list block (2026-12-28). Only `Appointment` (the draft story) remains in `src/templates`.
- [x] **Delete the dead files that nothing imports:** Done in the Next.js migration (2026-12-16), together with 18 unused legacy templates and the Create React App files.
- [x] **Clean up dependencies.** Done in the Next.js migration (2026-12-16). Down to 9 runtime and 4 dev packages; `npm audit` went from 67 findings to 3, all from the PostCSS bundled inside Next.js 15, which Next.js 16 fixes. **2026-12-28:** a 4th appeared, a newly published advisory for `postcss-selector-parser` 6.1.5 (via Tailwind 3, build-time only; fixed in 6.1.6). Check whether a non-forced `npm audit fix` clears it. Adding `marked` (dev, for the handoff PDFs) added none.
- [x] **Replace Create React App.** Done (2026-12-16): Next.js 15. `main` = static export (GoDaddy-ready, on Vercel as the stand-in), `preview` = server mode for the Visual Editor. npm audit went from 67 findings to 3, all from the `postcss` bundled inside Next 15. See docs/NEXTJS_MIGRATION_PLAN.md.
- [ ] **Tests and CI.** Partly done (Phase 5): `.github/workflows/site.yml` builds the export on every push and pull request, runs `scripts/smoke-test.mjs` (every published page exported, sitemap count, no tokens, no `../images` paths) and `scripts/apache-test.sh` (`.htaccess`, 404, redirects, headers). The failing `App.test.js` is gone. Still to do: component tests that render key bloks from fixture JSON (for example with Vitest).
- [x] **Storyblok content model in version control (2026-12-18).** `npm run schema:pull` saves the components (one JSON file each), folders, colour datasources and languages to `storyblok/schema/`, with stable output so diffs only show real changes. `npm run schema:check` (in CI) compares the code to it and fails on mismatches (tested with a planted fake component). No TypeScript types: the project is plain JavaScript. **Findings to act on:** `accordion_group`'s code reads a `spacing` field that doesn't exist, so the option does nothing; `card`, `column` and `columns` are still in the code map but depreciated, so retire them in the content audit.
- [ ] **Repo hygiene.**
  - Untrack `.DS_Store`.
  - Delete the stale `readme.txt`, which describes dragging the build folder onto an FTP host.
  - Fix the README's reference to `StoryblokPage.js`.
  - Rename the `FeaturedDoctorCard.jsx/` folder (`AccordianGroup.jsx` is now `AccordionGroup.jsx`), and fix "depreciating" to "deprecated".
  - Set a proper `theme_color` and `short_name` in `manifest.json`.
