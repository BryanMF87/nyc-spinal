# New York Center for Spinal Disorders: website

A marketing site for the practice, built with **Next.js 15** (App Router) and **Storyblok** (headless CMS). Editors build pages from reusable bloks in Storyblok's Visual Editor. Each Storyblok component maps to a React component in this repo.

- **Live site (not yet on this code):** https://nyspinaldisorders.com, hosted by GoDaddy. See [Going live on GoDaddy](#going-live-on-godaddy).
- **Production stand-in:** https://nyc-spinal.vercel.app (the exact static files GoDaddy would get)
- **Editing site:** https://nyc-spinal-git-preview-bryanmf87s-projects.vercel.app (the Visual Editor's default preview)

## How it works

One codebase builds in two modes:

| Mode | Command | Used by | What it does |
|---|---|---|---|
| **Static export** | `npm run build:export` → `out/` | `main` on Vercel, and GoDaddy | Every published page is pre-rendered to HTML at build time with the **public** token. No server, no secrets in the output. |
| **Server mode** | `npm run build` | `preview` on Vercel, `npm run local` | Pages are rendered on request. A request from the Visual Editor, verified by Storyblok's signed `_storyblok_tk` parameter, gets **draft** content using the **preview** token, which never leaves the server. Everyone else gets published content. |

Key files:
- `src/app/[[...slug]]/page.js`: one route for every page; it fetches the story and builds the page's metadata from its `seo` blok.
- `src/lib/storyblok-server.js`: the server-only Storyblok client (tokens, `getStory`, `getAllPages`, `getStoriesByType`, editor-signature check).
- `src/lib/storyblok-components.js`: the map of Storyblok component names to React components. **Register every new blok here.**
- `src/storyblok/`: the blok components. `BlokErrorBoundary.jsx` wraps each one, so a broken blok shows a notice in the editor and nothing to visitors, instead of breaking the page.
- `src/app/sitemap.js`, `src/app/robots.js`, `src/app/not-found.js`, `src/app/error.js`.
- `src/lib/sb-image.js`: resizes Storyblok images through Storyblok's image service. Use `{...sbImage(image.filename, { sizes })}` on `<img>`.
- `src/lib/site.js`: `SITE_URL`, the phone number, and the indexing switch.

## Scripts

| Command | What it does |
|---|---|
| `npm.cmd run dev` | **Day-to-day development.** Dev server at **https://localhost:3010/** (the Visual Editor's "Local" preview) with hot reload: code changes appear in seconds. See [Local development](#local-development). |
| `npm run local` | Production build served at https://localhost:3010/. Use it only to check how the built site behaves; it has no hot reload. |
| `npm run local:serve` | Serve the existing build again without rebuilding |
| `npm run build` | Server-mode build (what Vercel runs for `preview`) |
| `npm run build:export` | Static export to `out/` (what Vercel runs for `main`, and what goes to GoDaddy) |
| `npm run test:export` | Smoke-test `out/`: every published page exported, sitemap, robots, `.htaccess`, no tokens |
| `npm run test:a11y` | Accessibility scan of `out/` (axe-core, WCAG 2.1 A/AA, every page at desktop and phone widths, every accordion and menu opened). Add `-- --base <url>` to scan a live site. See [docs/ACCESSIBILITY_AUDIT.md](docs/ACCESSIBILITY_AUDIT.md). |
| `npm run schema:pull` | Save the Storyblok content model (components, folders, colour datasources, languages) to `storyblok/schema/`. Needs `STORYBLOK_MANAGEMENT_TOKEN`. Run it after changing anything in Storyblok's block library, then commit. |
| `npm run schema:check` | Check the code against `storyblok/schema/`: every mapped component exists, every usable component has React code, allowed blocks exist, and fields read in code exist (warnings). Runs in CI. |
| `npm run htaccess` | Regenerate `public/.htaccess` (from `docs/REDIRECT_MAP.md` and `security-headers.mjs`) and the security headers in `vercel.json` |
| `npm.cmd run handoff` | Build the **client handoff package**: the production export (indexing on), smoke test, production checks, accessibility scan, then `handoff/nyc-spinal-website-<date>/` with `site/`, `site.zip`, the install guide and the project report. See [Going live on GoDaddy](#going-live-on-godaddy). |

## Local development

1. Copy `.env.example` to `.env.local` and fill in both Storyblok tokens (Storyblok → Settings → Access Tokens).
2. One-time HTTPS certificate (mkcert):
   ```
   mkcert -install
   mkcert -key-file .certs/localhost-key.pem -cert-file .certs/localhost.pem localhost 127.0.0.1 ::1
   ```
   `.certs/` is git-ignored. On Bryan's PC, run mkcert from `%LOCALAPPDATA%\mkcert\mkcert-v1.4.4-windows-amd64.exe`; the Chocolatey shim is blocked.
3. `npm.cmd run dev`, then open a story in Storyblok and switch the preview to **Local**.
   - **Code changes** reload in the browser within seconds.
   - **Content edits** update live as you type.
   - **On Bryan's PC, run `npm.cmd`, not `npm`.** Windows Application Control blocks Next's native compiler when it's launched through the plain `npm` shim (for example from Git Bash). Launched through `npm.cmd` it loads normally.
   - A browser-console warning that `<body>` attributes like `cz-shortcut-listen` don't match comes from Chrome extensions (ColorZilla and similar), not from the site.
4. In Chrome, allow both **"Local network access"** and **"Apps on device"** for app.storyblok.com. Without them, the editor can't load localhost.

To check the static export locally: `npm run build:export && npm run test:export`.

## Branches and deployments

| Branch | Vercel | Build | URL |
|---|---|---|---|
| `preview` | Preview (branch overrides) | server mode | editing site, above |
| `main` | Production | static export (`BUILD_MODE=export`) | https://nyc-spinal.vercel.app |
| any other branch | Preview | server mode, published content only | generated per deployment |

### Workflow
1. Work on `preview`, or a feature branch merged into `preview`. Test with `npm run local`.
2. Push to `preview`. Vercel deploys the editing site; check it in the Visual Editor.
3. Merge `preview` into `main` **before** publishing content that uses new or changed bloks. Otherwise the next production build receives content for components it doesn't have.
4. Publish in Storyblok. The webhook rebuilds `main`, and the change is live in about 1.5 minutes.

### Publishing → rebuild
Storyblok → Settings → Webhooks has a webhook ("Vercel rebuild") for story published, unpublished, deleted and moved. It calls a Vercel Deploy Hook for `main` (Vercel → Settings → Git → Deploy Hooks). Treat the hook URL like a password: anyone with it can trigger builds. If a build is ever missed, redeploy `main` in Vercel.

### Vercel environment variables (Project → Settings → Environment Variables)

| Variable | Scope | Value |
|---|---|---|
| `STORYBLOK_PUBLIC_TOKEN` | Production and Preview | Storyblok public token (published content only) |
| `STORYBLOK_PREVIEW_TOKEN` | Preview, branch `preview` only | Storyblok preview token (can read drafts). **Never add it to Production.** |
| `BUILD_MODE` | Production | `export` |

- None of these names starts with `NEXT_PUBLIC_`, so Next.js never puts them in browser JavaScript. The CI smoke test fails if a token appears in the output.
- `SITE_URL` defaults to `https://nyspinaldisorders.com`. `ALLOW_INDEXING` is not set on Vercel, so every Vercel deployment is `noindex` and its `robots.txt` blocks crawlers. Only the GoDaddy build sets `ALLOW_INDEXING=true`.
- A changed variable only affects new deployments. Redeploy after editing one.
- Deployment Protection (Vercel Authentication) is off, so the Visual Editor can load the preview in its iframe. That's safe now: drafts are only served to signed editor requests.

### Storyblok Visual Editor (Settings → Visual Editor)
- **Default:** the `preview` URL above.
- **Local:** `https://localhost:3010/` (`npm run local`).
- Don't use `nyc-spinal.vercel.app` here. It's static and published-only, so saved drafts never appear.

### CI (GitHub Actions, `.github/workflows/site.yml`)
On every push to `main` or `preview`, and on pull requests, CI:
1. checks that `.htaccess` matches the redirect map
2. builds the static export
3. runs the smoke test
4. tests `.htaccess` against a real Apache 2.4 (404, redirects, HTTPS and www, headers)
5. runs the accessibility scan, failing on any WCAG 2.1 A/AA violation
6. uploads the export as the `site` artifact

It needs the repository secret `STORYBLOK_PUBLIC_TOKEN`. A `deploy-godaddy` job is ready, but skips itself until GoDaddy secrets exist.

### Security headers and Content Security Policy
`security-headers.mjs` is the single source:
- **GoDaddy:** `npm run htaccess` writes the headers into `public/.htaccess`.
- **Stand-in:** the same command writes `vercel.json`, limited to `nyc-spinal.vercel.app`.
- **Preview (server mode):** `next.config.mjs` adds a slightly wider policy that allows the Storyblok editor bridge and Vercel's toolbar.

During rollout the full policy is **report-only** (`ENFORCE = false`): browsers log what they would block, and nothing breaks. CI enforces it on every page and fails on any violation, so if new content needs another origin (a new embed, an asset host), add that origin to `security-headers.mjs`, then run `npm run htaccess`. See docs/CSP.md.

### Rollback
In Vercel → Deployments, open the last good deployment → **Instant Rollback**. Then revert the bad commit on the branch.

## Going live on GoDaddy
The static export runs on GoDaddy unchanged: `out/` plus `public/.htaccess` (redirects from the old site's URLs, HTTPS, the bare domain, the 404 page, security and cache headers). The full checklist is in [docs/NEXTJS_MIGRATION_PLAN.md](docs/NEXTJS_MIGRATION_PLAN.md), under "Handoff checklist". It covers the SFTP and Sucuri secrets, the webhook relay, and confirming the 23 hand-matched redirects in [docs/REDIRECT_MAP.md](docs/REDIRECT_MAP.md).

**The package for the client:** `npm.cmd run handoff` (from a clean, committed tree). It builds the export with `ALLOW_INDEXING=true`, so the output is indexable, unlike every Vercel build. It refuses to package if:
- a page is `noindex`
- the canonical domain is wrong
- a redirect points at a missing page
- the accessibility scan fails

The result goes to `handoff/nyc-spinal-website-<date>/` (git-ignored) and contains:
- `site/` and `site.zip`, the same files
- `INSTALL` and `PROJECT_REPORT`, each as PDF and Markdown, made from [docs/handoff/](docs/handoff/). These are the client-facing install guide and the decisions, Core Web Vitals and accessibility report. Edit them there. Chrome prints the PDFs (through `marked` and `puppeteer-core`) as tagged, accessible PDFs with bookmarks.
- `ACCESSIBILITY_SCAN.txt`, the scan of that exact build
- `BUILD_INFO.txt`, the commit and the checks

The content is a snapshot of what's published at build time, so make a new package whenever content changes before launch.

# Content model (Storyblok)

Documentation: https://www.storyblok.com/docs/guide/introduction

## How the block library is organised
Four folders, following atomic design (decisions and history in [docs/STORYBLOK_CONTENT_AUDIT.md](docs/STORYBLOK_CONTENT_AUDIT.md)):

| Folder | What's in it | Where editors can add it |
|---|---|---|
| **Content types** | Page, Condition, Procedure, Global settings (and Physician, unused) | when creating a story |
| **Sections** | Hero, Hero banner, Card grid, Two columns, Logo list, Feature banner, Featured card, CTA banner, CTA section, Story list | a Page's body only |
| **Elements** | headings, text, buttons, media, cards, grids, accordions; child items such as FAQ item, Accordion item and Story list group | inside sections, columns and cards |
| **Globals** | Header, Footer and their parts; SEO | the Global settings story; a page's SEO field |

"depreciated" holds old templates until they're deleted.

- **Allow-lists follow the folders:** a Page body accepts the Sections folder; columns, cards, grids and accordion panels accept the Elements folder. A few fields name their blocks (Card grid's items, a CTA's buttons, Accordion group's items, the FAQ fields). Allow-lists only limit what editors can add; existing content always renders.
- **Child items stay in Elements** (decided 2026-12-28): FAQ item, Accordion item and Story list group don't need a folder of their own. The rule is only that nothing but a section can be added directly to a page.
- **Story list** lists every published story of one content type (Conditions or Procedures) as linked cards, A to Z, with a search box; optional Story list groups split it under headings (the Procedures page groups by surgical and non-surgical). The stories aren't picked in the block: the server fetches them when the page is built (`src/lib/story-list-data.js`), so a newly published condition appears after the publish rebuild without editing the listing page. Card text is the story's short description; conditions without one use the first sentence of their overview (or the SEO description), procedures their hero description. To list another content type, add it to `SOURCES` in that file and to the block's "Stories" option.
- **Every section has a Label** as its first field: a note for editors, shown under the block name in the layout and never on the page. It's usually the section's heading. Elements show their own heading or title instead (Heading group and Rich text have a Label for this).
- **Display names, help text and thumbnails:** every block in use has a display name and a screenshot of itself as its preview image (asset folder "Block thumbnails"). Give a new block both. `npm run thumbnails` makes the screenshots: build in server mode (`npm.cmd run build`), then `npm run thumbnails -- story_list` shoots the first instance of that block it finds on the site (draft content, as in the editor), uploads it and sets it as the block's preview image. `--dry` only saves the screenshots to `.thumbnails/`; `--all` redoes every block; `card@about#2` picks the third Card on /about/. A replaced thumbnail stays in Assets until deleted there.
- **Header and footer** live in the `global-settings` story. The site reads them from a Global settings content type (`header` and `footer` fields) and still accepts the older shape, a Page whose body holds both.

## The content model in git
`storyblok/schema/` holds the block library as JSON: one file per component, plus the folders, the colour datasources (`datasources/`) and the languages. It's the record of the content model and its history.

**After changing anything in Storyblok's block library** (a field, an option, a folder, a datasource), run `npm run schema:pull`, check `git diff storyblok/schema` shows what you expect, and commit it, with the code change if there is one. CI runs `npm run schema:check`, so code and schema can't silently drift apart. Intentional exceptions, such as React-only components, are listed with reasons at the top of `scripts/check-schema.mjs`.

## Adding a blok
1. Create the component in Storyblok.
2. Create the React component in `src/storyblok/`. Spread `{...storyblokEditable(blok)}` on its root element so it's clickable in the editor.
3. Register it in `src/lib/storyblok-components.js`. The key is the Storyblok technical name.
4. Until it's registered, the editor shows a "No React component for …" notice in its place.
5. Once a page uses it: `npm run schema:pull`, then `npm run thumbnails -- <name>` for its preview image.

## Heading levels
Never hard-code `<h2>`–`<h6>` in a blok. Levels are automatic (`src/lib/heading-level.js`), so pages always have one `<h1>` and no skipped levels. The `<h1>` is the first Heading blok in the hero, whatever its variant; the Heading blok's variant only sets its size and style, never its level.
- **A card or list item's heading:** `const H = useHeadingTag("item")`, then `<H className="…">`. With the Heading component: `<Heading … kind="item" />`.
- **A section-style title:** `kind="title"`.
- **A blok that draws a heading and then renders nested bloks:** wrap the nested bloks in `<ContentBelow level={…} bloks={body}>` (see `AccordionCard.jsx`, or `StoryList.jsx` for group headings over cards).
- **A blok that is a section:** render it through `SectionShell`, which wraps the body in `<SectionLevel bloks={body}>` (see `CardGrid.jsx`).

The smoke test and the accessibility scan fail if a page has no `<h1>`, more than one, or skips a level.

## Rich text
Uses [storyblok-rich-text-react-renderer](https://www.npmjs.com/package/storyblok-rich-text-react-renderer):
```jsx
<div className="richtext">{render(blok.info)}</div>
```
Style rich-text elements through the `.richtext` class in `src/globals.css`.

## Referenced stories
`RELATIONS` in `src/lib/storyblok-server.js` lists the fields whose referenced stories are resolved, written as `component.field` (for example `conditions_page.conditions`). Add an entry when a blok references other stories.

## Icons
- Icon field type: https://github.com/jpkha/iconify-storyblok-fieldtype
- React: https://github.com/iconify/iconify/tree/main/components/react

To add an icon in Storyblok, add an `iconBlok` to any blocks field and pick an icon from its list. In a React component, use `import { Icon } from "@iconify/react";`.

# Design

## Text alignment on phones
"Centred" means centred from tablet width up (768 px) and left-aligned on phones, where long centred lines are hard to read. Editors keep the same options; the code maps them: the section Text alignment setting (`SectionShell`), Heading group and Rich text alignment, CTA section, Image card, and the CTA boxes in the condition and procedure templates (their buttons follow the text). **Always centred:** captions that belong to a centred picture or logo row (Media block caption, Thumbnail card title, Logo list caption) and the CTA banner box. Treatment cards are left-aligned at every size. Decided 2026-12-22.

## Color design tokens
- Storyblok holds color datasources for text and background options, which map to custom CSS colors.
- `src/globals.css` holds the custom colors in `@layer utilities` (brand-specific, not Tailwind-native).
- Tailwind-native colors used as design tokens must be safelisted in `tailwind.config.js`.
