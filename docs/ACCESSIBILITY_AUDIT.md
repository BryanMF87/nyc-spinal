# Accessibility audit (WCAG 2.1 AA)

**Date:** 2026-12-16 · **Site:** static export (`nyc-spinal.vercel.app`, the same files GoDaddy would serve) · **Standard:** WCAG 2.1 Level A and AA, plus axe-core best practices.

Automated tools catch roughly a third of accessibility problems. This audit combines them with code and content review. It is not a legal certification. Manual testing (Phase B) and content fixes (Phase C) are still open.

## How it was tested
- **Lighthouse 12** (accessibility category) on 13 pages that together cover all 57 blok types. Every page scored 100, which is why a deeper scan was needed.
- **axe-core 4.14**, all WCAG 2.0/2.1 A/AA rules plus best practices, at desktop (1366 px) and phone (390 px) widths, before and after opening every accordion, submenu and the mobile menu.
- **Code and content review:** headings, alt text, menus and accordions, focus, motion, audio, video, Flash and iframes.
- **Now automated in CI:** `npm run test:a11y` (`scripts/a11y-scan.mjs`) scans every page at both widths, opens each `aria-expanded` control and scans what it reveals. It fails the build on any WCAG A/AA violation.

## Phase A: code fixes (done 2026-12-16)

| # | Finding | WCAG | Fix |
|---|---|---|---|
| 1 | Mobile menu's "Contact Us" was a blank link. The button blok stores its text in `label`, but the mobile menu read `title`. | 2.4.4, 4.1.2 | `Header.jsx` renders non-menu bloks in the navigation list as themselves. |
| 2 | Accordions: an `<h3>` inside the `<button>` (invalid; the heading was lost), and no open/closed state. | 1.3.1, 4.1.2 | `AccordionCard`: heading wraps button, `aria-expanded`/`aria-controls`, panel `role="region"`. `AccordionGroup`: the same state and labels. |
| 3 | Mobile menu and submenu toggles didn't announce their state. | 4.1.2 | `aria-expanded`/`aria-controls`; submenu label names the section ("Our Physicians submenu"). |
| 4 | Scrollable tables couldn't be reached by keyboard; headers had no scope. | 2.1.1, 1.3.1 | Focusable, labelled scroll region; `scope="col"`. |
| 5 | Footer copyright contrast 3.67:1 (needs 4.5:1). | 1.4.3 | `text-gray-500` → `text-gray-400` (6.99:1). Neutral grey only; no brand colour changed. |
| 6 | 19 of 86 pages had no `<h1>`. | 1.3.1, 2.4.6 | A `page-hero` or `section-hero` heading inside the top `hero`/`hero_banner` blok renders as `<h1>` (`PageTitleContext` in `Heading.jsx`). Every page now has exactly one `<h1>`. |
| 7 | No skip link. | 2.4.1 | "Skip to main content", visible on focus; `<main id="main-content">`. |
| 8 | Motion ignored "reduce motion" (Hero parallax and rotation, footer pulse). | 2.2.2 | Hero skips the effect, and a site-wide `prefers-reduced-motion` rule stops CSS animations. Other visitors are unaffected. |
| 9 | 404 page heading order (`h1` → footer `h3`). | best practice | Footer location titles are `<h2>` (same look). |

**Result:** 0 WCAG A/AA failures across all 86 pages × 2 widths (172 page views), including every toggle. Page text is unchanged apart from the new skip link.

## Phase A2: heading outline enforced (done 2026-12-16)
- **Automatic heading levels** (`src/lib/heading-level.js`): levels follow the content structure, so no page can skip a level, whatever order editors put bloks in.
  - Section titles (the Heading blok, plus the section-style headings of SectionCard, CTABanner and SubSection) sit at the section's level.
  - Card and accordion-item headings sit one level below their section's title, or at the same level when the section has none.
  - Content under a component's own heading (SubSection, AccordionCard) starts one level below it.
- **Page title:** the first Heading blok in the hero (`hero`/`hero_banner`) is the page's `<h1>`, whatever its variant; any further heading in the hero is `<h2>`. **Variants only change how a heading looks, never its level.** (A render test covered every variant in every position.)
- **Rich text:** the highest heading in each rich-text block lands at the current level, the rest keep their spacing, and none can become a second `<h1>`. An `rt-hN` class keeps the editor's chosen size.
- **Checks:**
  - The smoke test fails unless every page has exactly one `<h1>` and no skipped levels.
  - The accessibility scan fails on `page-has-heading-one`, `heading-order` and `empty-heading`, including inside opened accordions.
  - A nightly CI run (06:00 UTC) rebuilds `main` with the published content and runs every check, catching problems introduced by publishing, which rebuilds on Vercel without CI.
- **Result:**
  - 76 of 824 headings moved up one level to close gaps; text and CSS classes are unchanged.
  - The 6 skipping pages are fixed.
  - 0 failures and 0 warnings over 172 page views.
- **Note:** the 18 rich-text H1s in Storyblok sit in `hero_banner`'s unused `text` field and never render. They're harmless leftovers that could be cleared.

## Colour policy
Contrast fixes may adjust **neutral greys** only. If a fix would touch a brand colour (`primary` `#003666`, `secondary` `#0062B1`, or the brand utilities in `globals.css`), stop and bring the options to Bryan first: a stronger overlay, larger or bolder text, or a different background.

## Phase B: manual checks (open)
- [ ] Keyboard-only walkthrough: tab order, visible focus, menus, accordions, skip link.
- [ ] Zoom 200% and reflow at 320 px width (1.4.4, 1.4.10).
- [ ] Screen-reader spot-check with NVDA (free, Windows) on home, a doctor page and Contact.
- [ ] Text over images: 315 elements axe couldn't judge (white text on hero and banner photos). Measure only; any fix needs approval under the colour policy.

## Phase C: content (open; Storyblok, not code)

| Finding | WCAG | Recommendation |
|---|---|---|
| 4 radio interviews (MP3) on Dr. Tindel's page have no transcripts. | 1.2.1 (A) | AI speech-to-text, reviewed by a person, published under each player. |
| 1 video (`interview4.mp4`) has no captions or transcript. | 1.2.2 (A) | The same pipeline produces a `.vtt` captions file for the player. |
| 9 Flash animations (Ruffle) on Common Diagnoses: no text alternative, and Ruffle adds a hidden focusable input. | 1.1.1, 2.1.1, 4.1.2 | Replace with captioned MP4s or images with descriptions. Listed as a known issue in the CI scan until then. |
| About page: the second map (Flatiron office) is titled "Upper East Side". | 2.4.6 | Retitle it "Flatiron District office location" in Storyblok. |
| Accessibility statement. | — | Re-check its claims once Phases B and C are done. |

Images: every `<img>` has an `alt` attribute. The 5 with `alt=""` are decorative (backgrounds, or a card image next to its own title).
