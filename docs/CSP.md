# Content Security Policy

**Status (2026-12-18): phase 1, report-only.** The policies are defined in `security-headers.mjs` and generated into `public/.htaccess` and `vercel.json` (`npm run htaccess`). The preview gets its policy from `next.config.mjs`. CI enforces the static policy on every page at both widths, with all toggles opened (`npm run test:a11y`), and fails on any violation; the nightly run repeats that with the current published content.

**Phase 2 (enforce):** after a clean week of nightly runs and one Visual Editor session with DevTools open (look for `[Report Only]` console lines while editing), set `ENFORCE = true` in `security-headers.mjs`, run `npm run htaccess`, and commit.

Below is the original read-only research (inventory, tested policies, trade-offs) that the implementation follows.

---

# Content-Security-Policy research: nyc-spinal (read-only)

Date: 2026-12-18. Commit tested: `6c15ac9` (main = preview, Ruffle already removed).
No repo files changed, nothing committed, no Storyblok writes. Everything below is in this scratchpad folder.

## 1. Summary

- The site needs only **5 external origins** in its own documents: `a.storyblok.com` (images, MP3/MP4), `api.iconify.design` (+ fallback `api2.iconify.design`) for icon JSON, `www.google.com/maps/embed` (iframe), and, in the editor only, `app.storyblok.com` (bridge script). The Vercel **preview** deployments also inject `vercel.live` (Vercel Toolbar).
- Two non-obvious requirements: **`media-src blob:`** (MediaCard turns the `captions` WebVTT text into a blob URL; the Drexel video's captions break without it) and **`style-src 'unsafe-inline'`** (3 inline `<style>` blocks from Hero/AllConditions/AllProcedures plus about 240 React `style=` attributes; the bridge also injects a `<style>`).
- Next.js inline scripts: 1137 inline `<script>` across 87 HTML files (up to 28 per page, 296 distinct hashes across the site). Recommended: **`script-src 'self' 'unsafe-inline'`** in both modes for now (reasons in section 4).
- The recommended static policy (**v2**) produced **0 violations** on **all 86 sitemap pages + the 404** (desktop, 114 accordions/menus opened, media played, caption tracks shown, one client-side navigation per page) and 0 violations **enforced** on 9 sample pages at desktop and phone width. The preview policy (**p1**) produced 0 violations on preview, with and without editor query params (the bridge loaded).
- Nothing on the site broke. No blockers found. The open risks are listed in section 8.

## 2. Inventory (evidence-based)

Method: (a) grep of a fresh `npm run build:export` output (`out/`, 87 HTML files) and `src/`; (b) puppeteer-core runtime crawl of https://nyc-spinal.vercel.app and the preview URL, recording every request by origin and resource type (`csp-test.cjs`).

| Origin / source | What | Pages | Directive | Evidence |
|---|---|---|---|---|
| `'self'` (site origin) | HTML, `/_next/static` JS/CSS chunks, RSC `.txt` fetches on client navigation, `/manifest.json`, `/favicon.ico`, `/images/*`, `fetch('/backend/appointment.php')` (Appointment template) | all | script/style/img/connect/manifest | runtime: document, script, stylesheet, fetch, manifest, image |
| inline `<script>` | Next.js hydration (`self.__next_f.push(...)`), 1137 in total, max 28/page | all | script-src | `out/**/*.html`; v0 run: 252 script-src-elem violations |
| inline `<style>` element | `Hero.jsx:126`, `AllConditions.jsx:88`, `AllProcedures.jsx:142` | /, /all-conditions/, /all-procedures/ | style-src-elem | v0: style-src-elem inline on / and /all-conditions/ |
| `style="..."` attributes | React `style={}` in Hero, LogoList, Map, SectionWrapper (background-image), FeaturedDoctorCard overlay, rich-text colours (`color:#374151` x216) | most | style-src-attr | v0: 58 style-src-attr violations on 6 of 9 sample pages |
| `https://a.storyblok.com` | Images via the image service (`/m/180x0`, `/m/1024x0`...), `<link rel=preload imagesrcset>`, CSS `background-image` from SectionWrapper, video posters; MP4 (media_block animations, interview4.mp4) and MP3 (4 interviews); PDFs/ZIP are plain links (navigation, not covered by CSP) | all (images); /common-diagnoses/, /nathaniel-tindel-md/ (media) | img-src, media-src | runtime: image, media; v0 img-src 281 + media-src 66 violations |
| `blob:` | MediaCard caption track (`URL.createObjectURL(new Blob([captions]))`) | /nathaniel-tindel-md/ (Drexel video) | media-src | `src/storyblok/MediaCard.jsx:13-20`; runtime: `texttrack` blob:; v0: media-src blob violation |
| `https://api.iconify.design` (fallback `https://api2.iconify.design`) | `@iconify/react` fetches icon JSON at runtime (`/mdi.json?icons=...`) and renders inline SVG | all 86 pages | connect-src | runtime: fetch; `node_modules/@iconify/react/dist/iconify.js:616` lists both hosts |
| `https://www.google.com/maps/embed?pb=...` | Map blok iframe (Storyblok `embed_url`) | /about/, /contact/ | frame-src | runtime: document(subframe); v0 frame-src violations |
| Inside the Maps iframe: `maps.gstatic.com`, `maps.googleapis.com`, `places.googleapis.com`, `fonts.googleapis.com`, `fonts.gstatic.com`, `data:` | Google's own frame resources | /about/, /contact/ | **none needed** (governed by Google's document, not ours) | runtime: all `(subframe)`; no violations under v2 |
| `data:image/svg+xml` in the main frame | Chrome's built-in media-control icons (pages with `<video>`/`<audio>` and maps) | 4 pages | none (UA internals are exempt) | no img-src violation with v2 (no `data:` allowed), enforced too |
| `https://app.storyblok.com/f/storyblok-v2-latest.js` | Visual Editor bridge, injected by `@storyblok/js` only when the URL contains `_storyblok_tk` (`storyblok-js.mjs:1096,1129`). The bridge itself makes no network requests: it uses `postMessage` and injects one `<style>` (grep of the downloaded script) | preview, editor only | script-src | preview run with dummy `_storyblok_tk` params: script-src-elem violation under v2, 0 under p1 |
| `https://vercel.live/_next-live/feedback/feedback.js` | Vercel Toolbar, injected by Vercel into the webpack runtime chunk of **preview** deployments (not in the HTML, not on the production stand-in) | preview only, every page | script-src (+ more once the toolbar is active, see 8) | preview run: script-src-elem violation from `webpack-*.js` under v2 |
| Outbound links only (no CSP impact) | google.com/maps links, YouTube watch links (/neel-shah-md/), LinkedIn, Instagram, Amazon, cms.gov, feeschedule.zip (a link to a file in this Storyblok space since 2026-12-28; it was on the old space 286588373298994 before) | various | none | grep of `out/` |

Not found: web fonts (no `@font-face` in the CSS; system fonts), analytics or tag managers, `eval`, workers, websockets in production, external stylesheets, `<object>`/`<embed>`, and since today Ruffle/jsDelivr.

Console errors in the runtime crawl: none except the expected 404 on `/does-not-exist/`. `net::ERR_ABORTED` on MP3/MP4 is the browser stopping a `preload=metadata` range request, which is normal.

Side finding (not CSP): `/about/` and `/` have `<link rel="canonical" href="https://www.nycspinaldisorders.com...">` (nyc**spinal**, with www) from the story's `seo.canonical_url`, while the site is `nyspinaldisorders.com`. Worth checking in Storyblok.

## 3. Policies tested and results

Harness: `csp-test.cjs` + `policies.cjs`. It intercepts the top-level HTML response with the CDP Fetch domain, adds the policy as `Content-Security-Policy-Report-Only` (or enforced with `--enforce`), and records `securitypolicyviolation` events, console errors and every request. Per page: scroll to the bottom (lazy images/iframes), click every `aria-expanded="false"` control once, play every `<video>`/`<audio>` muted and set caption tracks to `showing`, then follow one internal link (client-side navigation, RSC fetch). Widths: desktop 1366x900 and phone 390x844 (mobile, touch, DPR 2).

| Run | Policy | Target | Mode | Result |
|---|---|---|---|---|
| baseline | none | live stand-in, 9 sample pages x 2 widths | - | inventory above; 0 console errors except the 404 |
| v0 | `default-src 'self'` + object/base/form/frame-ancestors | same | report-only | 849+ violations: script-src-elem inline (252), img-src a.storyblok (281), connect-src iconify (156), media-src a.storyblok (66) + blob (2), style-src-attr (58), frame-src google (16), style-src-elem (4) |
| v1 | allowlist incl. `img-src data:`, `frame-src https://www.google.com`, `upgrade-insecure-requests` | same | report-only | **0** (Chrome warns that `upgrade-insecure-requests` is ignored in report-only) |
| **v2** | v1 tightened: no `data:`, `frame-src` narrowed to `/maps/embed` | same | report-only and **enforced** | **0 / 0**, pages work at both widths |
| **v2** | same | **all 85 sitemap pages + 404**, desktop | report-only | **0** (114 controls opened, 86 client navigations) |
| hash | v2 with per-page `'sha256-...'` for every inline script instead of `'unsafe-inline'` | 9 sample pages, desktop | enforced | **0**, client-side navigation works too |
| v2 | static policy on preview, with dummy `_storyblok_tk` params (bridge loads) | preview, 3 pages x 2 | report-only | 12: `script-src-elem` for `app.storyblok.com` (bridge) and `vercel.live` (toolbar) |
| **p1** | v2 + `app.storyblok.com` + `vercel.live` | preview, 4 pages x 2 in editor mode; 3 pages x 2 plain | report-only | **0 / 0** |

Not testable here: the page **inside** the real Visual Editor iframe (that needs a Storyblok login), and `frame-ancestors` (ignored in report-only). The bridge source shows no fetch/XHR/WebSocket, only `postMessage` and one injected `<style>`, so p1 should cover it. Bryan's editor check confirms it (section 6).

## 4. Inline scripts: decision per mode

**(a) Static export (GoDaddy and the Vercel stand-in): `script-src 'self' 'unsafe-inline'`.**
- Nonces are impossible: the HTML is fixed at build time.
- Hashes work (tested, 0 violations), but each page has its own inline scripts (296 distinct hashes across the site, up to 28 per page). One site-wide header would be about 16 KB, beyond typical Apache/Sucuri header limits. Per-page headers in `.htaccess` (one `<Files>` block per page) are impractical. The only workable form is a post-build step that adds `<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'sha256-...'">` to each HTML file, alongside the header. A meta policy can't carry `frame-ancestors` or reporting, so the header still has to exist, and the hashes change every build.
- What `'unsafe-inline'` costs: an HTML-injection bug could run script. The XSS surface is small: no user-generated HTML (TableSection fixed 2026-12-16), content comes from a trusted CMS, there are no cookies or sessions and only one form. The allowlist still stops loading script from or sending data to other origins (`connect-src`, `script-src` hosts, `object-src 'none'`, `base-uri`, `form-action`), which is where most of the value is.
- Optional later hardening: the post-build meta-hash script (about 30 lines; the hashing logic is in `policies.cjs` `hash`).

**(b) Server mode (preview on Vercel): `'unsafe-inline'` + host allowlist now; nonces optional.**
- A nonce needs middleware that generates a nonce per request, sets the CSP request and response headers, and lets Next add the nonce to its own scripts. Then `script-src 'nonce-X' 'strict-dynamic'`, which also covers the bridge and the toolbar because trusted chunks inject them.
- Next's usual cost, "forces dynamic rendering", barely applies here: the preview page already reads `searchParams` (the editor signature check), and the response is `Cache-Control: private, no-store` with `X-Matched-Path: /[[...slug]]`, so it is already rendered per request. Any prerendered route (for example the 404) would need checking.
- But the preview is noindex and used only by editors, so nonces add little security there. It also creates a second policy that differs from production. Worth doing as a learning exercise (middleware, request headers), not as a priority.
- `next dev` (the Visual Editor's local preview at https://localhost:3010) needs `'unsafe-eval'` and the HMR websocket, so apply no CSP in development (`NODE_ENV !== "production"`).

## 5. Recommended policies (exact text, not applied anywhere)

### 5a. GoDaddy / static export: `.htaccess` (via `scripts/generate-htaccess.mjs`)

This replaces the existing `frame-ancestors`-only line. The final policy keeps exactly the same `frame-ancestors 'self' https://app.storyblok.com`.

Phase 1, observe. Keep the existing enforced line, which still protects against framing, because `frame-ancestors` is ignored in report-only:
```apache
Header always set Content-Security-Policy "frame-ancestors 'self' https://app.storyblok.com"
Header always set Content-Security-Policy-Report-Only "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https://a.storyblok.com; media-src 'self' blob: https://a.storyblok.com; connect-src 'self' https://api.iconify.design https://api2.iconify.design; frame-src https://www.google.com/maps/embed; font-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self' https://app.storyblok.com"
```
Phase 2, enforce (one line, replacing both):
```apache
Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https://a.storyblok.com; media-src 'self' blob: https://a.storyblok.com; connect-src 'self' https://api.iconify.design https://api2.iconify.design; frame-src https://www.google.com/maps/embed; font-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self' https://app.storyblok.com; upgrade-insecure-requests"
```
(`upgrade-insecure-requests` works only when enforced. It is harmless: every asset is already https.)

### 5b. Vercel stand-in (static export, `main`): `vercel.json`

`next.config.mjs` `headers()` is ignored with `output: "export"`, so the stand-in has to use `vercel.json`. Scope it to the production host so the preview deployments don't get a second, stricter CSP: two enforced policies intersect, and that would block the bridge. Use the same policy as GoDaddy so the stand-in tests what GoDaddy will send.
```json
{
  "framework": "nextjs",
  "headers": [
    {
      "source": "/(.*)",
      "has": [{ "type": "host", "value": "nyc-spinal.vercel.app" }],
      "headers": [
        { "key": "Content-Security-Policy-Report-Only", "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https://a.storyblok.com; media-src 'self' blob: https://a.storyblok.com; connect-src 'self' https://api.iconify.design https://api2.iconify.design; frame-src https://www.google.com/maps/embed; font-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self' https://app.storyblok.com" },
        { "key": "Content-Security-Policy", "value": "frame-ancestors 'self' https://app.storyblok.com" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
      ]
    }
  ]
}
```
(Vercel already sends HSTS. For phase 2, swap the two CSP entries for the single enforced policy from 5a.) Verify after deploy with `curl -sI https://nyc-spinal.vercel.app/ | grep -i content-security`.

### 5c. Vercel preview (server mode, `preview`): `next.config.mjs` `headers()`

`headers()` runs only in server mode, so this never touches the export. It adds the bridge and Vercel Toolbar origins:
```js
const isExport = process.env.BUILD_MODE === "export";
const isDev = process.env.NODE_ENV !== "production"; // next dev needs eval + HMR: no CSP locally

const previewCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://app.storyblok.com https://vercel.live",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https://a.storyblok.com",
  "media-src 'self' blob: https://a.storyblok.com",
  "connect-src 'self' https://api.iconify.design https://api2.iconify.design https://vercel.live",
  "frame-src https://www.google.com/maps/embed https://vercel.live",
  "font-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self' https://app.storyblok.com",
].join("; ");

const nextConfig = {
  ...(isExport && { output: "export" }),
  trailingSlash: true,
  images: { unoptimized: true },
  ...(!isExport && !isDev && {
    async headers() {
      return [{
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy-Report-Only", value: previewCsp }, // phase 2: rename to Content-Security-Policy
          { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://app.storyblok.com" }, // drop in phase 2
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      }];
    },
  }),
};
```
Alternatives to allowing `vercel.live`: turn off the Vercel Toolbar for the project (Vercel dashboard -> Project -> Settings -> Vercel Toolbar -> disable for preview). Then drop the three `vercel.live` entries. That is the simpler and stricter option if the toolbar isn't used.

Note: `npm run local` (production server mode on https://localhost:3010) also gets this policy. That is fine and useful for local testing.

## 6. Rollout

1. **Report-only on Vercel first** (5b + 5c), merged via preview -> main as usual.
2. **Observe, for free:**
   - Primary: rerun the harness (`node csp-test.cjs <base> v2`), or let CI do it (section 7). It covers every page at two widths, which is the realistic traffic for a site with no visitors yet.
   - Manual: DevTools Console shows `[Report Only] Refused to ...` messages.
   - Editor check (needed, because it can't be automated without a login): Bryan opens a few stories in the Visual Editor with DevTools open on the iframe and checks for `[Report Only]` lines while editing, clicking bloks, and saving.
   - Real-user reports (optional, once live): add `report-to` / `report-uri` to an endpoint. Free options: report-uri.com's free tier, or a tiny logging endpoint (a Vercel function on the preview project; or a PHP script on GoDaddy, which already runs PHP for `appointment.php`). Not needed before launch.
3. **Enforce** after a clean week of nightly runs and one editor session: swap to the single enforced line (5a/5b/5c phase 2).
4. **GoDaddy** gets the same two steps through `generate-htaccess.mjs`. The Apache CI test checks the header is present.

## 7. CI testing

- **`scripts/apache-test.sh`:** extend the existing `header` checks so Apache sends the policy and `frame-ancestors` stays in it:
  ```bash
  header "CSP present"               Content-Security-Policy  "default-src 'self'"                      "$BASE/"
  header "CSP keeps frame-ancestors" Content-Security-Policy  "frame-ancestors 'self' https://app.storyblok.com" "$BASE/"
  ```
  (During phase 1, check `Content-Security-Policy-Report-Only` for the first line.)
- **Violation test (the important one):** put the policy into `scripts/a11y-scan.mjs`, which already visits every page at desktop and phone width and opens every `aria-expanded` control. Two small additions:
  1. its built-in static server sends the CSP header on HTML responses (read it from the generated `.htaccess` so there is a single source of truth), **enforced**, so a violation also shows up as broken behaviour;
  2. `page.evaluateOnNewDocument` registers a `securitypolicyviolation` listener, collected through `page.exposeFunction`; any violation fails the run with page, directive and blocked URI.

  This runs on every push/PR and in the nightly content rebuild. That matters because **Storyblok content can introduce new origins** (an editor pastes a non-Google map embed, a YouTube iframe, or an asset from another space). The nightly run catches that within a day.
- `csp-test.cjs` in this folder is a working prototype of both parts (CDP header injection + violation listener).

## 8. Open questions / risks

1. **Vercel Toolbar on preview:** only the script load was exercised; with a logged-in Vercel user the toolbar also opens iframes, websockets (Pusher) and images/fonts from Vercel hosts. That is untested here. Either disable the toolbar (recommended) or check the editor with DevTools during the report-only phase and add what it reports.
2. **Real Visual Editor iframe** was not tested (it needs a login). Code reading suggests p1 is enough (bridge = `postMessage` + one `<style>`), but Bryan's editor check is the confirmation.
3. **Sucuri** may add its own security headers (for example `X-Frame-Options: SAMEORIGIN`) in front of GoDaddy. That would not break the editor (it frames the Vercel preview, not GoDaddy) but could conflict. Check `curl -I` once Sucuri is in front.
4. **`vercel.json` `has: host` scoping** follows Vercel's documented routing syntax but wasn't deployed here. Verify with `curl -I` on both the stand-in and the preview URL after the first deploy.
5. **Content-driven origins:** the policy is only as complete as today's content. New embed types or assets on another host (e.g. `a-us.storyblok.com`, which `sb-image.js` already accepts) need a policy update. CI (section 7) is the guard.
6. **Iconify runtime API:** a third-party request on every page (and a privacy and availability dependency). Bundling the ~40 icons used offline (`@iconify/react` `addCollection`, or switching to `lucide-react`, already a dependency) would remove `api.iconify.design` from `connect-src` entirely. Worth a separate TODO.
7. Canonical URLs pointing at `www.nycspinaldisorders.com` (section 2 side finding).
8. **GoDaddy injects a monitoring script (found 2026-12-28).** GoDaddy's cPanel hosting appends an inline `_trfd.push(...)` script and `<script src="https://img1.wsimg.com/traffic-assets/js/tccl.min.js">` to every HTML page it serves, including today's live site. Its own comment says customers can opt out through hosting support. CI can't see it (it tests its own server), and on the stand-in Vercel doesn't add it. Once the static site is on GoDaddy, the report-only policy will log `script-src` reports for `img1.wsimg.com`, and the script's own requests may add `connect-src` or `img-src` reports. Before enforcing, decide one of two options: ask GoDaddy support to switch the script off (preferred: it's third-party collection on a health site), or allow its hosts. The handoff docs (INSTALL.md, PROJECT_REPORT.md) tell the client about it.

## Files in this folder
- `csp-test.cjs`: test harness (puppeteer-core from the repo's node_modules)
- `policies.cjs`: v0, v1, v2, p1, hash policies
- `result-v0.json`, `result-v1.json`, `enforce-v2.json`, `all-v2-desktop.json`, `hash-enforce.json`, `preview-editor-v2.json`, `preview-editor-p1.json`, `preview-plain-p1.json`, `live-none.json`: raw results
- `dl/`: downloaded bridge.js and feedback.js (inspected with grep only, never executed)
