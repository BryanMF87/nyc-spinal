# New website: project report

**For:** New York Center for Spinal Disorders · **Date:** 28 December 2026 · **Status:** built, tested and ready to install on the practice's current GoDaddy hosting (see the install guide, `INSTALL.pdf`).

## Summary

- **The website was rebuilt on modern, supported technology,** with an editing system the practice's staff can use without a developer. It runs on the same GoDaddy hosting. The editing system and its live preview use free plans today; section 4 covers whether those plans suit a live practice site.
- **It's fast.** On ten representative pages it scores 91–100 on phones and 99–100 on desktops in Google's PageSpeed Insights. In these lab tests, Google's Core Web Vitals targets are met everywhere except phone loading speed on two pages: About (3.4 seconds) and Contact (2.6 seconds), against a 2.5-second target.
- **It was built and tested to WCAG 2.1 Level AA,** the accessibility standard the practice asked for. An automated scan of every page, on desktop and phone, finds no WCAG violations, and manual checks covered keyboard use, zoom, small screens, a screen reader, colour contrast and media. This is a technical result, not a legal certification; section 2 explains the limits.
- **Old addresses keep working.** 49 of the 72 pages whose addresses changed already redirect to their new pages, and 23 more are waiting for the practice to confirm them. Redirects carry bookmarks and search rankings over to the new addresses.
- **A few decisions are needed before launch** (section 4), mainly who owns the editing account, confirming those 23 addresses, and a legal review of the accessibility statement.

## 1. What was built, and why

### Content editing: Storyblok
The current site has no editing system, so every text change needs a developer. The new site's content lives in **Storyblok**, a hosted content system. Staff edit pages in a visual editor that shows the page as they type, and publish when ready. Pages are assembled from reusable building blocks (heroes, sections, cards, FAQs and so on), so new pages look consistent without design work.

The All Conditions and All Procedures pages now build their lists automatically from every published condition and procedure. All Conditions went from 8 listed conditions to all 36.

### Technology: from Create React App to Next.js
The current site, and the first version of this rebuild, were built with **Create React App**. Its makers (the React team at Meta) officially retired it in February 2025, so it no longer receives updates. Connected to an editing system, it had two more problems:
- **Content was assembled in the visitor's browser.** Search engines and link previews got an almost empty page, and visitors waited for the content to arrive.
- **Every visitor's browser needed an access key to the editing system,** and anyone could read it. In the first version of this rebuild, that key could also read unpublished drafts.

The new site uses **Next.js**, a widely used, actively maintained framework, in its "static export" mode:
- **Every page is built in advance as a complete HTML file.** Search engines see the full content, and pages load quickly.
- **No keys are in the site.** Content is fetched while the site is built, never by visitors' browsers.
- **It runs on the existing GoDaddy hosting** as plain files, with no server software or database to maintain or patch.
- **Known security findings dropped from 67 to 4.** All 4 are in tools used only while building the site, not in the files visitors receive. Routine updates, including a planned Next.js upgrade, remove them.
- **The trade-off:** because pages are built in advance, a change published in Storyblok appears on the live site a few minutes later rather than instantly.

### Hosting: stays on GoDaddy
The site stays on the practice's GoDaddy hosting, behind its existing Sucuri firewall. One included settings file (`.htaccess`) handles HTTPS, a single preferred address, the redirects from old addresses, the "page not found" page, security headers and caching. A test copy runs at https://nyc-spinal.vercel.app, hidden from search engines; all the results in this report were measured there or on the same files.

### Old addresses and search engines
- **All 85 pages** of the current site were inventoried. 13 keep their address, and 72 moved to clearer ones (for example `/herniated-discs` became `/conditions/herniated-disc/`). Each moved page gets a permanent (301) redirect, which tells Google to transfer its ranking to the new address.
- **Every page has its own title, description and social-sharing preview,** and names `https://nyspinaldisorders.com` as its official address.
- **A sitemap lists every page for search engines.** Only the production files allow indexing; the test copies tell search engines to stay away, so they never compete with the real site.

### Images and media
- **Images are resized automatically** for each screen and sent in modern formats. The home page went from 9.2 MB of images to 0.6 MB, and About from 4.9 MB to 0.5 MB.
- **The nine Flash animations were replaced with videos.** Flash stopped working in all browsers in 2021.

### Security and privacy
- **No passwords or access keys are in the website files.** Every build is checked for this automatically.
- **Security headers** tell browsers to use HTTPS only and to block common attacks. A stricter content security policy is in monitoring mode: browsers report what it would block, and nothing breaks. The recommendation is to switch it on after a period of monitoring on the live site.
- **The site itself collects no visitor data:** it has no forms, no analytics and no tracking, which keeps patient health information out of the website entirely. Like any website, the outside services in section 5 see a visitor's basic connection details when their content loads.
- **GoDaddy adds its own script to every page it hosts.** It's a performance-monitoring script (from `img1.wsimg.com`), and it's on the current site too. Its own note says customers can opt out through GoDaddy hosting support. For a health site, we recommend asking GoDaddy to switch it off.

### Automatic checks
Every change to the code, and every night with the current content, the site is rebuilt and checked automatically. The checks cover:
- every page builds, and the sitemap is complete
- no access keys appear in any file
- the redirects and "page not found" page work on a real Apache server, the same kind GoDaddy uses
- every page passes the accessibility scan

A change that breaks any of these is caught before it reaches visitors.

## 2. Accessibility: WCAG 2.1 Level AA

### How it was tested
- **Automated scan of every page** with axe-core, a widely used accessibility testing engine, against all WCAG 2.0 and 2.1 Level A and AA rules. Each page is scanned on desktop and phone, then again with every menu and accordion opened. The scan runs on every change and every night, and the result for these exact files is in `ACCESSIBILITY_SCAN.txt`.
- **Google Lighthouse** accessibility score on ten representative pages.
- **Manual checks:**
  - keyboard-only use of eight key pages
  - zoom to 200% and screens 320 pixels wide on every page
  - a screen-reader spot check (NVDA)
  - colour contrast measured for text over photos
  - a review of every audio and video file
- **Code review** of headings, image descriptions, menus, accordions, focus and motion.

### Results
- **Automated scan:** 0 WCAG A or AA violations on any page, at either screen size, with every menu and accordion opened.
- **Lighthouse accessibility:** 100 out of 100 on all ten pages tested, on phone and desktop.
- **Manual checks:** all passed after the fixes below.

### What the audit found, all fixed before handoff
The audit was run on the new site as it was being built. Some of these issues came with the content carried over from the current site, such as the media and the Flash animations.

| Area | Problem found | Now |
|---|---|---|
| Page structure | 19 pages had no main heading, and some skipped heading levels, which confuses screen-reader navigation. | Every page has exactly one main heading. Heading levels are set automatically from the page's structure, so editors can't break them. |
| Menus and accordions | Screen readers weren't told whether they were open or closed; the mobile menu had a blank link. | Open and closed states are announced, and every link has a name. |
| Keyboard | There was no way to skip the menu, scrollable tables couldn't be reached, and map frames showed no focus. | A "Skip to main content" link, keyboard-reachable tables, and a visible focus outline everywhere. |
| Contrast | Footer text, and white text on some home-page photo cards, were too faint. | Both meet the 4.5:1 minimum, without changing the brand colours. |
| Small screens | Long titles on 19 condition and procedure pages forced sideways scrolling on narrow phones. | No page scrolls sideways at 320 pixels or at 200% zoom. |
| Motion | Animations ignored the visitor's "reduce motion" setting. | Animations stop for visitors who ask for reduced motion. |
| Media | Four radio interviews had no transcripts, one video had no captions, and nine Flash animations couldn't be used by keyboard or screen reader. | Transcripts and captions are added, and the animations are click-to-play videos with text descriptions. |

### Limits, stated plainly
- **This is not a legal certification or an independent audit.** Automated tools find only part of all accessibility problems, which is why the manual checks were done. A full test with several screen readers (JAWS, VoiceOver) by an independent accessibility specialist would give a stronger assurance.
- **Text over photos:** every text passes at the photo's typical shade. At the very lightest spots of a few photos, it measures slightly below 4.5:1.
- **Not covered:**
  - the linked PDF documents (patient forms and similar)
  - the Google Maps embeds, whose controls Google provides
- **Accessibility depends on content too.** New images need a description, new audio or video needs a transcript or captions, and link text should say where it leads (not "click here"). The nightly scan catches many mistakes, but not all, so editors should keep these rules in mind.

### The accessibility statement
The accessibility statement page carries over the current site's text unchanged, because it's legal text. That text appears to be a vendor's standard template:
- it describes an "accessibility menu" the site doesn't have
- it names the wrong domain (nycspinaldisorders.com)
- it has no date or response time

We recommend the practice's counsel review it before launch. The same applies to the Section 1557 notice page, where counsel should confirm the named coordinator. Whether particular laws require WCAG 2.1 AA of the practice is also a question for counsel; this report covers the technical side only.

## 3. Speed: Core Web Vitals

Google measures page experience with three **Core Web Vitals**:
- **Largest Contentful Paint (LCP):** how quickly the main content appears. The target is 2.5 seconds or less.
- **Cumulative Layout Shift (CLS):** how much the page jumps around while loading. The target is 0.1 or less.
- **Interaction to Next Paint (INP):** how quickly the page responds to taps and clicks. It can only be measured with real visitors, so lab tests use **Total Blocking Time (TBT)** in its place, where 0 ms is ideal.

**How it was measured:** Google PageSpeed Insights (Lighthouse 13.9) on the test copy, 28 December 2026. The phone test simulates a mid-range phone on a slow 4G connection, so it's deliberately demanding; the desktop test uses a fast connection.

| Page | Phone score | Phone LCP | Desktop score | Desktop LCP | CLS (worst) | TBT (worst) |
|---|---|---|---|---|---|---|
| Home | 99 | 2.3 s | 100 | 0.7 s | 0 | 0 ms |
| About | 91 | **3.4 s** | 99 | 0.7 s | 0 | 0 ms |
| Our Doctors | 98 | 2.4 s | 100 | 0.5 s | 0 | 10 ms |
| Neel Shah, MD | 99 | 2.0 s | 100 | 0.5 s | 0.051 | 0 ms |
| All Conditions | 99 | 2.2 s | 100 | 0.5 s | 0 | 0 ms |
| All Procedures | 100 | 1.8 s | 100 | 0.5 s | 0 | 0 ms |
| Herniated Disc (a condition page) | 98 | 2.3 s | 100 | 0.5 s | 0 | 0 ms |
| Extreme Lateral Interbody Fusion (a procedure page) | 98 | 2.4 s | 100 | 0.4 s | 0 | 0 ms |
| Contact | 97 | **2.6 s** | 99 | 0.7 s | 0.01 | 0 ms |
| Got Your Back | 100 | 1.7 s | 100 | 0.4 s | 0.013 | 0 ms |

- **Layout stability and responsiveness meet the targets on every page.**
- **Loading speed meets the target everywhere except About and Contact on phones** (3.4 and 2.6 seconds), both in Google's middle band, "needs improvement". The main cause is image size. PageSpeed estimates savings of about 340 KB on About and 130 KB on Contact, so slightly smaller images on those pages would bring both under 2.5 seconds.
- **Best Practices scored 100 on every page.**
- **The SEO score on the test copy is 69 by design.** The test copy tells search engines not to index it, and PageSpeed marks that down. The production files allow indexing.
- **One SEO note:** Our Doctors has two links that say only "Learn more". Naming the doctor in the link text ("Learn more about Dr. …") would help search engines and screen-reader users.
- **No real-visitor data yet.** Google only reports real visitors' Core Web Vitals once a site has enough traffic, and the test copy has almost none. About a month after launch, Google Search Console's Core Web Vitals report will show real results for nyspinaldisorders.com.

Other possible improvements are small, under 0.2 seconds each:
- a slightly faster stylesheet load on phones
- 12 KB less JavaScript for very old browsers
- longer browser caching for some files (measured on the test copy; on GoDaddy, the included settings file sets its own caching)

## 4. Decisions and tasks before launch

| # | Item | Who |
|---|---|---|
| 1 | **Confirm the 23 old addresses** in the appendix of the install guide. | The practice |
| 2 | **Choose `www` or no `www`** (the package uses no `www`). | The practice |
| 3 | **Ownership of the Storyblok account:** all text, images, videos and documents live there, and the site loads its images and media from it. Agree who owns the account and its plan, and add the editors who need access. | The practice and the developer |
| 4 | **Automatic publishing:** the practice adds the GoDaddy SFTP login, and optionally a Sucuri API key, as secrets in GitHub (see the install guide). Without them, each update is uploaded by hand. | The practice |
| 5 | **Hosting for the editor's live preview:** the preview runs on Vercel's free plan, which is for non-commercial use. For a live practice site, either move it to a free host that allows commercial use, or use Vercel's paid plan. | The practice and the developer |
| 6 | **Legal review** of the accessibility statement and the Section 1557 page (section 2). | The practice's counsel |
| 7 | **Online booking (optional):** if wanted, a HIPAA-compliant scheduling service, embedded in the site. | The practice |
| 8 | **Analytics (optional):** if wanted, a privacy-safe tool chosen with health-privacy rules in mind. | The practice and counsel |
| 9 | **GoDaddy's monitoring script:** ask GoDaddy hosting support to switch it off (section 1). | The practice |
| 10 | **Small content touch-ups (optional),** listed below. | Editors, in Storyblok |

The content touch-ups:
- the two "Learn more" links on Our Doctors
- the About page's social-sharing title, which shows the old domain name
- three condition names written in lowercase or with hyphens ("cervical myelopathy", "cervical fracture", "Cervical-Facet Syndrome")
- short descriptions for four conditions whose list card opens with background rather than a definition (Sacroiliac Joint Dysfunction, Post-Laminectomy Syndrome, Lumbar Facet Joint Syndrome and Lumbar Kyphosis)

## 5. Services the site relies on

| Service | What for | If it's unavailable |
|---|---|---|
| GoDaddy hosting and Sucuri firewall | Serving the site (GoDaddy also adds its monitoring script, see section 1) | The site is down |
| Storyblok | Content editing; images, video, audio and documents | Pages still load, but images and media don't |
| Iconify (free public icon service) | The small icons on buttons and cards | Icons are missing; text and links still work |
| Google Maps | The office maps on About and Contact | The maps don't show; addresses are still listed |
| GitHub | The code, and automatic building, testing and publishing | Updates pause; the live site is unaffected |
| Vercel | The test copy and the editor's live preview | Editing preview pauses; the live site is unaffected |

## 6. For developers

- **Stack:** Next.js 15 (React 19) as a static export, Storyblok as the content system, Tailwind CSS 3. Plain JavaScript.
- **Code:** https://github.com/BryanMF87/nyc-spinal. Its `README.md` covers local setup, the two build modes (static export for production, server mode for the editor preview), publishing and the block library.
- **Detailed records in the repository:**
  - `docs/NEXTJS_MIGRATION_PLAN.md`: the migration and the full launch checklist
  - `docs/ACCESSIBILITY_AUDIT.md`: every accessibility finding and fix
  - `docs/CSP.md`: the content security policy
  - `docs/REDIRECT_MAP.md`: every old address and its new page
- **Making a new package:** `npm run handoff` builds the production files, runs every check, and writes a new dated folder like this one.
- **Planned technical follow-ups:**
  - upgrade to Next.js 16 and the current Storyblok SDK
  - switch the content security policy from monitoring to enforcing
  - add error and uptime monitoring
