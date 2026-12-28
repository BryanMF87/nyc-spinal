# Migration plan: Create React App → Next.js, with production on GoDaddy

Status: **Migration complete (2026-12-16).** `preview` and `main` run Next.js, and the `nextjs` working branch is merged and retired. What remains is the GoDaddy handoff (§11), which only applies if the client goes live.

## 1. Context and constraints

- **The client's live site** (https://nyspinaldisorders.com) runs on GoDaddy and is an older Create React App build **without Storyblok**. This project rebuilds it on Storyblok. The client may or may not adopt it, but we build it as if they will.
- **We have no access to the client's GoDaddy account.** Everything up to the actual upload must work without it.
- **Free tiers only:** Vercel Hobby, GitHub Actions, and Storyblok's free plan. Paid Storyblok features such as Releases are not available.
- **Final domain:** `https://nyspinaldisorders.com`.
- **A delay of a few minutes** between publishing and the change going live is acceptable.

## 2. Verdict

**Next.js can produce a site that runs on the current GoDaddy hosting.** Its *static export* mode (`output: "export"`) generates a plain HTML file for every page at build time. GoDaddy serves those files the same way it serves today's React build: no Node.js server is needed.

The trade-off: a static export can't use Next.js features that need a server at request time. Publishing in Storyblok therefore triggers a rebuild and upload, which takes a few minutes, instead of going live instantly.

## 3. What we know about the GoDaddy setup

Checked on 2026-12-16 with read-only requests to https://nyspinaldisorders.com:

| Finding | What it means |
|---|---|
| It serves an **older Create React App build** (`/static/js/main.eb54f609.js`). | Today someone builds the site and copies the files to GoDaddy. A static export fits that process. |
| It sits behind **`Server: Sucuri/Cloudproxy`**, GoDaddy's Website Security firewall and CDN. | Sucuri caches pages, so the cache must be cleared after each deploy. |
| `/.htaccess` returns 403 (the file exists and is protected). | The host is Apache, so we can use `.htaccess` for 404s, redirects, HTTPS and headers. |
| `/conditions` and `/does-not-exist` return **404**. | Deep links on the current live site probably fail when reloaded. Static export fixes this, because every page is a real file. |
| `/backend/appointment.php` returns 404. | The old PHP form handler isn't there, so the appointment form on the live site doesn't work either. |

## 4. Target architecture

```
                  Storyblok (content)
                   │              │
   Visual Editor ──┘              └── "Story published" webhook
         │                                   │
         ▼                                   ▼
  Vercel: `preview` branch            GitHub Actions on `main`
  Next.js in SERVER mode              Next.js in EXPORT mode
  - draft content                     1. build static HTML for all pages
  - preview token stays on server     2. smoke-test the output
  - live editing via draft mode       3. publish to the Vercel stand-in
  - noindex                           4. attach a zip of the site to the run
                                      5. upload to GoDaddy over SFTP and clear
                                         the Sucuri cache (DISABLED until the
                                         client provides credentials; see §11)
                                             │
                          ┌──────────────────┴──────────────────┐
                          ▼                                     ▼
            Vercel `main`: production stand-in        GoDaddy (Apache + Sucuri)
            nyc-spinal.vercel.app                     https://nyspinaldisorders.com
            the exact same files, noindex             only once the client goes live
```

- **One codebase, two build modes.** An environment variable switches between `output: "export"` and Next.js's normal server mode.
  - **The `preview` branch** runs in server mode, so draft mode keeps the preview token on the server.
  - **The `main` branch** builds the exact static files that GoDaddy would receive.
- **The production stand-in.** Until the client goes live, `nyc-spinal.vercel.app` serves the `main` export. That way we test the real production files on free hosting. The only thing it can't test is the Apache-specific `.htaccess` file.
- **No tokens in production.** Content is fetched while the site is built, never in a visitor's browser.
- **Search engines index only the GoDaddy build.** Canonical URLs point to `https://nyspinaldisorders.com`, which today still serves the old site. To avoid confusing Google, every build sets `noindex` unless `ALLOW_INDEXING=true`, and only the GoDaddy deploy sets that.

## 5. Publishing and rebuilds

- **What triggers a build:** Storyblok's "story published" webhook (plus every push to `main`).
- **A relay may be needed:** GitHub's dispatch API requires an auth header, and Storyblok webhooks may not support custom headers. If they don't, a small relay passes the call on: a free n8n workflow, or a serverless function on the preview deployment. Phase 0 confirms which.
- **Frequent publishing is batched automatically.** The workflow uses GitHub's `concurrency` setting: one deploy runs at a time, and only the newest trigger waits in the queue (`cancel-in-progress: false`, so an upload is never cut off halfway). Ten publishes in five minutes produce about two builds, and the last one always includes the latest content.
- **"Deploy now" button:** a manual `workflow_dispatch` trigger for urgent fixes or a missed webhook.
- **Fallback if publishing is very frequent:** switch to scheduled builds, for example hourly during office hours, plus the manual button.
- **Cost:** a build takes about 3 minutes. GitHub's free tier (2,000 minutes per month for private repos, unlimited for public) covers hundreds of deploys a month. Each build makes about 90 Storyblok API requests, however many visitors there are. Today, every visitor's browser calls the API.
- **Expected delay from publish to live:** about 3–6 minutes.

## 6. Which TODO items this closes

| TODO item | Result |
|---|---|
| Replace Create React App, plus the 67 audit findings | Closed |
| Crawlers and link previews see an empty page | Closed (every page is full HTML) |
| Preview token in public JavaScript | Closed (it stays on the Vercel server; production has no token) |
| 404 and error handling | Closed (`not-found.js` as a real 404 via `.htaccess`; `error.js`; per-blok error boundary) |
| Default viewport tag and titles | Closed (metadata API) |
| Pick one canonical domain | Closed (`SITE_URL=https://nyspinaldisorders.com`, used everywhere) |
| `noindex` on the preview deployment | Closed (`noindex` everywhere except the GoDaddy build) |
| Live-editing script loaded in production | Closed (production has no live-editing code at all) |
| Security headers | Partly: set in `.htaccess`, which takes effect at handoff |
| Leftover debug logs, unused dependencies, dead files | Closed during the port |

## Phase 0 results (2026-12-16)

| Check | Result |
|---|---|
| Old URL inventory | 85 live URLs: 13 unchanged and 72 that move. See [REDIRECT_MAP.md](REDIRECT_MAP.md); 23 rows matched by hand still need confirming. |
| Legacy templates in use | Only `condition`, `procedure`, `conditions_page` and `procedures_page`. The other 17 in `src/templates` are deleted, not ported. |
| Webhooks | Storyblok can't send custom headers; the free plan has no signing secret; failed webhooks are never retried. **Decision:** a relay API route that checks a secret in the URL, plus a "Deploy now" button and a nightly build as a safety net. |
| SDK and framework | **Decision: Next.js 15 with `@storyblok/react` 5.4.4** (v5 supports Next 13–15, not 16). Fetching uses `apiPlugin` from `@storyblok/js` 4.2.4, the same version the SDK uses; the SDK's `/rsc` entry is avoided because it contains a server action, which static export rejects. Moving to Next.js 16 and SDK v8 comes later, as a separate step. |
| Static export | ✅ All 85 pages plus `404.html`. Real content in the HTML. No tokens anywhere in `out/`. |
| Draft and live editing | ✅ Passed in the Visual Editor on Vercel: the page loads, clicking a blok selects it, typing updates live, saved drafts persist, and drafts are not visible to the public. **Change from plan:** no draft-mode cookie. Each request's `_storyblok_tk` signature is checked on the server, so iframe cookie blocking doesn't matter and no `pageExtensions` trick is needed. |
| Real 404 | ✅ HTTP 404 in server mode. On GoDaddy it will come from `ErrorDocument` in `.htaccess`. |
| Pre-rendering caught real bugs | `/all-conditions` crashed on the current site (a rich-text object was printed as text) and is now fixed. The Hero read `window` during render; it now uses Tailwind breakpoints. |
| Not yet verified | Live editing on a page with related stories. Moved to Phase 4. |
| Local environment | Windows Application Control blocks Next's native SWC binary, so local builds use the slower WebAssembly fallback. Vercel isn't affected. |

## Phase 1–2 results (2026-12-16)

- **Rendering decision: client-first.** Every blok is pre-rendered to full HTML, then hydrated in the browser. This keeps `useStoryblokState` live editing working unchanged; server components can come later as an optimisation.
- **Environment variables:** `STORYBLOK_PUBLIC_TOKEN` and `STORYBLOK_PREVIEW_TOKEN` (server-only); the `REACT_APP_*` fallbacks are removed.
- **Removed:**
  - the Create React App entry files, `generate-sitemap.mjs`, and the tracked `public/sitemap.xml`
  - the react-router and Helmet shims: 10 files now use `next/link`
  - 18 unused legacy templates and 4 dead bloks
  - 12 unused packages
- **Kept:** `appointment_page`, because the unpublished draft "appointment" story uses it.
- **Error handling:** each blok has its own error boundary, and Suspense wraps bloks **only for verified editor requests**. In visitor builds, Suspense let React move large sections to the end of the HTML (69 pages were affected in the first attempt), so it's left out there. Tested with a deliberate crash:
  - the export refuses to build
  - the editor gets a red notice while the rest of the page renders
  - visitors are unaffected
- **Regression check:** the visible text of all 87 exported pages is identical to the Phase 0 baseline. No tokens in `out/` or in browser JavaScript.
- **Visible change:** `Map` padding now works when an editor enables it (it was ignored before).
- **Local dev limitation:** on this PC, `next dev`'s browser runtime fails (`exports is not defined` inside Next itself), most likely because Windows Application Control forces the WebAssembly compiler. Production builds (`next build && next start`) and Vercel work. See TODO.md.

## Phase 3 results (2026-12-16)

Routing, the 404 page and the error page were already built in Phases 0–2, so Phase 3 covered SEO files and images.

- **`app/sitemap.js`:** 85 published pages on `https://nyspinaldisorders.com`, each with its last-published date (`cdn/links` with `include_dates=1`). Built at build time (`dynamic = "force-static"`), so it's part of the static export.
- **`app/robots.js`:** `Disallow: /` unless `ALLOW_INDEXING=true`, which allows crawling and adds the sitemap URL. Both modes were checked. `public/robots.txt` was deleted.
- **Images:** `src/lib/sb-image.js` adds Storyblok's `/m/<width>x0` resizing (WebP when the browser accepts it, never wider than the original), plus `srcset`/`sizes`, across 18 components. Images below the first screen are `loading="lazy"`. SVG, GIF, video and local files are left unchanged. Plain `<img>` was kept instead of `next/image`, which would change layout and gives nothing extra in a static export.
  - Home: 9,236 KB → 586 KB of images. About: 4,920 KB → 531 KB.
  - All 66 resized URLs return 200.
- **Bug found:** `../images/...` paths broke on the new trailing-slash URLs (`/conditions/x/` + `../images` = `/conditions/images`, a 404). Switched to `/images/...` on condition pages and All Procedures.
- **SDK patch rolled back.** `@storyblok/react` 5.4.23 adds a `css-what` advisory chain (audit 3 → 8) and fixes none. Staying on 5.4.4 until the v8 / Next 16 upgrade.
- **Checks:** both builds pass; page text 87/87 identical to the Phase 0 baseline; 0 tokens in `out/` and `.next/static`; npm audit still 3.

## Phase 5 results (2026-12-16)

**Change from the original plan:** Vercel builds the stand-in itself (`main` with `BUILD_MODE=export`), and a Storyblok webhook calls a Vercel Deploy Hook directly, with no relay or extra token. GitHub Actions tests and packages the export, and holds the GoDaddy deploy job. The relay is only needed at handoff, to trigger the GoDaddy job from Storyblok.

- **`scripts/smoke-test.mjs`** (`npm run test:export`): fails if a published page is missing, if `404.html`, `sitemap.xml`, `robots.txt` or `.htaccess` is missing, if the sitemap count is wrong, if a token appears in any text file, or if a page uses a relative `../images` path. Tested by planting each problem in a copy of `out/`: all caught, exit code 1.
- **`public/.htaccess`**, generated by `scripts/generate-htaccess.mjs` (`npm run htaccess`) from `docs/REDIRECT_MAP.md`:
  - www → bare domain and HTTPS (it trusts `X-Forwarded-Proto` because of Sucuri)
  - 49 live 301 redirects; the 23 manual matches are commented out until confirmed (set the row's Match column to `confirmed` and re-run)
  - trailing-slash redirect and the 404 page
  - security headers
  - cache headers (`/_next/static` immutable, HTML `no-cache`)

  CI fails if the file and the redirect map drift apart.
- **`.github/workflows/site.yml`:**
  - **Build job,** on pushes to `main`, `preview` and `nextjs`, and on pull requests: export build → smoke test → Apache 2.4 test (`scripts/apache-test.sh`) → `site` artifact.
  - **`deploy-godaddy` job:** `main` only, skipped unless the `GODADDY_SFTP_*` secrets exist. It uses lftp mirror (deleting stale remote files is opt-in) and then clears the Sucuri cache. `concurrency` runs one deploy at a time.
  - **Triggers:** "Deploy now" is `workflow_dispatch`; `repository_dispatch` (`storyblok-publish`) is reserved for the handoff relay.
  - **Indexing:** `main` CI builds use `ALLOW_INDEXING=true`, because that artifact is what GoDaddy serves. Vercel builds never set it.
- **Needs:** a GitHub Actions secret `STORYBLOK_PUBLIC_TOKEN`.

## Phase 6 results (2026-12-16)

- **Vercel:** `BUILD_MODE=export` (Production), `STORYBLOK_PUBLIC_TOKEN` (Production and Preview), `STORYBLOK_PREVIEW_TOKEN` (Preview, branch `preview`), and a Deploy Hook for `main`.
- **`preview`** fast-forwarded to the Next.js code. Server mode: signed editor requests get drafts, visitors and forged signatures get published content, real 404, `noindex`, no tokens in browser JavaScript. Bryan's Visual Editor test passed 6/6, including drafts no longer being visible to normal visitors.
- **`main`** fast-forwarded. Vercel's first export-mode build worked: real HTML, 404, sitemap, `noindex`, robots `Disallow: /`, no tokens, and no drafts even for a signed editor request (it's static). CI on `main` passed; the GoDaddy job skipped.
- **Storyblok webhook** ("Vercel rebuild": published, unpublished, deleted, moved) → Deploy Hook. Tested by publishing a change and reverting it: each publish started one build within seconds, and each build was Ready in 1m 31s.

## Phase 7 results (2026-12-16)

- **README** rewritten for Next.js: modes, scripts, local development, branches, environment variables, webhook, CI, rollback, content model.
- **`.env.example`:** only the variables the code uses. The `REACT_APP_*` and CRA HTTPS settings are gone (also from Bryan's `.env.local`).
- **Local Visual Editor preview:** `npm run local` (`scripts/local-https.mjs`) builds in server mode and serves `https://localhost:3010/` with an mkcert certificate in `.certs/` (git-ignored), because `next dev` can't run on Bryan's PC. Verified: visitors get published content, signed editor requests get drafts, real 404. Content edits are live; code changes need a rebuild.
- **CI** runs on `main`, `preview` and pull requests. The `nextjs` branch was deleted after merging.
- **TODO.md** updated: CRA replaced, crawlers, 404 and error handling, preview token, and editing script all done.

## 7. Phases

Work happens on a new `nextjs` branch created from `preview`. The current Create React App site keeps running on `preview` and `main` until Phase 6.

### Phase 0: Discovery and proof of concept (1 session, then a go/no-go decision)
1. **Inventory the old URLs** from the live site's `sitemap.xml` and map them to the new addresses (these become the redirects in the handoff package).
2. **List which legacy page templates (`src/pages`) published stories still use.** Only those get ported; the rest are deleted.
3. **Build a proof of concept on Vercel that confirms the risky parts:**
   - One codebase builds in both modes. The export build must not fail on the draft-mode route; the planned technique is a different file extension per mode, set in `pageExtensions`.
   - Draft mode works inside the Visual Editor's iframe, with live editing working, including the draft cookie inside the iframe (Storyblok's docs flag this).
   - Check whether Storyblok webhooks can send custom headers. This decides whether the relay in §5 is needed.
4. **Choose the Storyblok SDK version:** stay on v5 (its `@storyblok/react/rsc` entry) or upgrade to v8, which is built for the Next.js App Router. I lean towards v8, so we don't migrate twice.

**Go/no-go:** if the dual-mode build or editing inside the iframe fails, the fallback is to make the preview a static export too, with drafts fetched in the browser as today. Everything else still works; only the preview token stays exposed, as it is now.

### Phase 1: Scaffold
- Next.js (App Router, JavaScript; TypeScript later), Tailwind 3 with the current config, design tokens and safelist, and `globals.css`.
- Storyblok setup in `src/lib/storyblok.js`, with the component map moved over from `index.js`.
- Environment variables:
  - `STORYBLOK_PUBLIC_TOKEN` and `STORYBLOK_PREVIEW_TOKEN`: **server-only** (no `NEXT_PUBLIC_` prefix), so they never end up in the browser.
  - `SITE_URL=https://nyspinaldisorders.com`.
  - `BUILD_MODE`: `export` or `server`.
  - `ALLOW_INDEXING`: `false` everywhere except the GoDaddy deploy.
- In export mode, `next.config.js` uses `output: "export"`, `trailingSlash: true` (each page becomes a folder with an `index.html`, which suits Apache) and a custom image loader for Storyblok's image service.

### Phase 2: Port the components (the bulk of the work)
- **73 Storyblok components.** Only **8** use state, effects or click handlers; they get `"use client"`. The rest work as server components unchanged.
- **25 files with react-router `Link`** switch to `next/link` (`to=` becomes `href=`).
- **Helmet** (5 files) is replaced by `generateMetadata()`, which reads the `seo` blok. `ScrollToTop` is deleted, because Next.js handles scroll position itself.
- The header and footer from `global-settings` are fetched once in `app/layout.js`.
- Legacy templates still used by published stories are ported; the rest are deleted.
- Each blok is wrapped in a per-blok error boundary, so one broken blok shows a placeholder in the editor and nothing for visitors. The SDK's fallback component is switched on inside the Visual Editor only.

### Phase 3: Routing and data
- `app/[[...slug]]/page.js` handles every page, with `generateStaticParams()` listing all published slugs from Storyblok's `cdn/links` endpoint.
- In export mode, `dynamicParams = false` makes unknown URLs fall through to `not-found.js`.
- The `RELATIONS` array is reused for `resolve_relations`.
- `app/not-found.js`: Home, Contact and (212) 249-3840, with `noindex`.
- `app/error.js`: the same contact options plus "Try again".
- `app/sitemap.js` and `app/robots.js` replace `generate-sitemap.mjs`. `robots` disallows everything unless `ALLOW_INDEXING=true`.

### Phase 4: Preview on Vercel (server mode)
- ✅ Done in Phase 0: each request's `_storyblok_tk` signature (a SHA-1 hash of space ID, preview token and timestamp, under an hour old) is checked on the server before draft content is served. No cookie.
- Live editing uses the SDK's documented approach (`StoryblokPreview` in v8, or `useStoryblokState` in v5). No hand-written bridge code.
- When `nextjs` replaces `preview`, the existing Visual Editor URL keeps working unchanged.
- Still to verify: live editing on a page with related stories.
- **Check:** the preview token appears in **no** JavaScript file served by the preview.

### Phase 5: Production pipeline (GitHub Actions)
- Triggers: a push to `main`, the Storyblok publish webhook (directly or through the relay), and the manual "Deploy now" button. Concurrency batching as described in §5.
- Steps:
  1. build with `BUILD_MODE=export`
  2. smoke-test the output: every expected page exists, and no file contains a token
  3. deploy to the Vercel stand-in
  4. attach `site.zip` to the run
  5. upload to GoDaddy over SFTP and clear Sucuri — **written and documented, but skipped unless the GoDaddy secrets exist**
- Write the `.htaccess` file now; it's part of the handoff package:
  - `ErrorDocument 404 /404.html`
  - force HTTPS
  - choose between `www.` and the bare domain (one redirects to the other)
  - the 301 redirects from Phase 0
  - cache headers
  - security headers

### Phase 6: Switch the repo over
- Point the Vercel `main` deployment at the export build (the stand-in) and the `preview` deployment at server mode.
- Run the verification checklist (§8) against both.
- Prepare the handoff package (§11).

### Phase 7: Clean-up
- Remove `react-scripts`, `react-router-dom`, `react-helmet-async`, the CRA files and the unused dependencies.
- Update the README, `claude.md` and TODO.md.

## 8. Verification checklist
- [ ] All roughly 85 published pages exist in the export and render the same as the current Vercel site (side-by-side comparison of home, a condition, a procedure, a physician page and the forms page).
- [ ] View-source shows real content and the correct `<title>`, description, canonical URL (`https://nyspinaldisorders.com/...`) and Open Graph tags.
- [ ] Every non-GoDaddy build shows `noindex` in its HTML and disallows crawling in `robots.txt`.
- [ ] Unknown URL → the 404 page. (A real 404 *status* on Apache is checked at handoff via `.htaccess`.)
- [ ] No Storyblok token in any production file. The preview token is absent from the preview's JavaScript.
- [ ] Visual Editor: live typing updates the preview, including on a page with related stories. Publishing triggers the production rebuild, and the change is on the stand-in within minutes. Rapid publishes are batched.
- [ ] Lighthouse SEO and performance scores at least as good as the current site.
- [ ] Mobile layout, header menus and the accordion, audio and Ruffle components still work.

## 9. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Dual-mode build (export plus draft mode) proves fragile | Proven in Phase 0 first; documented fallback to a static preview. |
| The draft-mode cookie is blocked in the editor iframe | Tested in Phase 0; Storyblok's docs describe the issue and the fix. |
| Storyblok webhooks can't authenticate with GitHub | A relay (n8n or a small function), or fall back to scheduled builds plus the manual button. |
| Frequent publishing causes many builds | Concurrency batching; scheduled builds as a fallback. |
| The `.htaccess` file can't be tested without GoDaddy access | Keep it small and standard; test it during handoff on a staging subdomain if the client allows one. |
| The Storyblok SDK upgrade (v5 → v8) causes changes | Decided in Phase 0 with a working proof of concept; the per-blok error boundaries limit the damage. |

## 10. Effort estimate
Roughly **6–8 working sessions**:
- Phase 0: 1
- Phases 1–3: 3–4
- Phase 4: 1
- Phases 5–7: 1–2

This assumes Phase 0 passes.

## 11. Handoff checklist (only if the client goes live)

The repo is fully usable without this. Everything in "Ready now" is built and tested in CI. The rest needs the client.

### Ready now
- [x] **`public/.htaccess`:** 404 page, HTTPS, `www.` → bare domain, trailing slash, 49 redirects, cache and security headers. Tested against Apache 2.4 on every push.
- [x] **Redirect map:** `docs/REDIRECT_MAP.md`, from the Phase 0 inventory. `npm run htaccess` regenerates `.htaccess` from it.
- [x] **GoDaddy deploy job** (`deploy-godaddy` in `.github/workflows/site.yml`). It skips itself until these GitHub Actions secrets exist: `GODADDY_SFTP_HOST`, `GODADDY_SFTP_USER`, `GODADDY_SFTP_PASSWORD`, plus optional `SUCURI_API_KEY` and `SUCURI_API_SECRET`. Optional repository variables: `GODADDY_SFTP_PATH` (default `public_html`) and `GODADDY_DELETE_STALE` (default `false`).
- [x] **The `main` CI build sets `ALLOW_INDEXING=true`,** so the `site` artifact is exactly what GoDaddy should serve. Vercel builds never set it.
- [x] **"Deploy now":** GitHub → Actions → Site → Run workflow (branch `main`).
- [x] **Client handoff package (2026-12-28):** `npm.cmd run handoff` builds the production export and checks it. It writes `handoff/nyc-spinal-website-<date>/` with:
  - `site/` and `site.zip`
  - the install guide `docs/handoff/INSTALL.md`, for manual cPanel or SFTP upload: backup, `.htaccess` merge, Sucuri, checks, Search Console and rollback
  - `docs/handoff/PROJECT_REPORT.md`: decisions, Core Web Vitals and accessibility, plus the decisions the client must make
  - both documents as tagged PDFs as well as Markdown
  - the accessibility scan of that build, and build info
- [x] **Found 2026-12-28:** GoDaddy's cPanel hosting injects a monitoring script (`img1.wsimg.com`) into every HTML page. It's documented for the client, with a recommendation to opt out through GoDaddy support. It must be settled before CSP enforcement (docs/CSP.md, risk 8).

### To do at handoff
- [ ] **Confirm the 23 hand-matched redirects** in `docs/REDIRECT_MAP.md` with the content owner. Change each row's Match column to `confirmed`, then run `npm run htaccess` and commit.
- [ ] **Storyblok → GoDaddy trigger.** Storyblok's webhook can't send the auth header GitHub requires, so add a small relay: for example a route on the `preview` deployment, `/api/storyblok-publish?secret=…`, that calls GitHub's `repository_dispatch` (`storyblok-publish`) with a fine-grained token limited to this repo. The workflow already listens for it. Until then, use "Deploy now" after publishing.
- [ ] **Check the Sucuri cache-clear call** against Sucuri's current API documentation, using the client's key.
- [x] **Manual fallback, documented for the client:** `docs/handoff/INSTALL.md` (in every handoff package). The CI `site` artifact from a `main` run holds the same files, kept for 14 days.
- [ ] **Editor guide:** publishing goes live after the build and upload, about 3–6 minutes.

- [ ] **Accessibility statement (legal text): only with the client's law team.** The published statement is UserWay's stock template: it describes an "accessibility menu" widget the site doesn't have, uses the wrong domain (nycspinaldisorders.com), and has no date, response time or known limitations. The review and a proposed rewrite are archived in `docs/handoff/ACCESSIBILITY_STATEMENT_REVIEW.md`. Open questions for counsel: the conformance wording (WCAG 2.1 AA; whether HHS's 2024 Section 504 rule applies), who monitors compliance@spine-nyc.com, the response time, and which other formats staff can provide.
- [ ] **Section 1557 page: legal review.** The placeholder contact was filled in 2026-12-18; counsel should confirm a named coordinator and the required notices.

### What we need from the client
- [ ] **SFTP access to GoDaddy** for automated deploys. Without it, every publish needs a manual upload. This is the key requirement.
- [ ] **A Sucuri API key and secret** (GoDaddy Website Security dashboard), or acceptance of clearing the cache manually.
- [ ] **What else is in the hosting account** (other folders, email-related files), so the deploy never touches them. Keep `GODADDY_DELETE_STALE` off until this is known.
- [ ] **Their choice of `www.` or the bare domain.** `.htaccess` currently redirects `www.` to the bare domain, matching `SITE_URL`.
- [ ] **Optional: a staging subdomain** (for example `new.nyspinaldisorders.com`) to sign off before going live.
- [ ] **Preview hosting decision.** Vercel Hobby is for non-commercial use. For a live client site, the editing preview either moves to a free host that allows commercial use or the client pays for Vercel Pro.
- [ ] **Storyblok plan check:** confirm the free plan's limits fit the client's editors.
- [ ] **Forms and booking decision.** For anything collecting patient health information, use a HIPAA-appropriate third-party embed such as ZocDoc.

### Go-live steps
1. Back up the current GoDaddy site files.
2. The client adds the SFTP and Sucuri secrets in GitHub (Settings → Secrets and variables → Actions). They enter them directly, never through chat or email.
3. Run "Deploy now" on `main` (to staging first if it exists), then run the §8 checklist and confirm real 404 statuses and the redirects.
4. Add the Storyblok → GoDaddy relay webhook.
5. Submit `https://nyspinaldisorders.com/sitemap.xml` in Google Search Console and watch for crawl errors for two weeks.
6. Rollback if needed: restore the backup or re-upload the previous artifact, then clear Sucuri.
