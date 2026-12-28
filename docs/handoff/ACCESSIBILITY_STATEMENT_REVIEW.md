# Accessibility statement: review and proposed rewrite (archived)

**Status:** archived 2026-12-18 for the go-live handoff. Nothing here has been applied. The statement is legal text: change it only with the client's law team's consent, and only once the client takes this site live.

This was a read-only review of the published `accessibility-statement` story against the site and `docs/ACCESSIBILITY_AUDIT.md`. The current text is kept below the review for comparison.

---

# Accessibility statement review (read-only)

**Date:** 2026-12-18 · **Story:** `accessibility-statement` (published 2026-12-17 11:55 UTC) · **Rendered:** https://nyc-spinal.vercel.app/accessibility-statement/

Nothing was changed in the repo or in Storyblok. The only data source was the public Content Delivery API, plus read-only page fetches.

## Files in this folder
- `accessibility-statement.txt`: the published blocks as an outline (block type, `_uid`, all text)
- `rendered-new.txt` / `rendered-old.txt`: the `<main>` text of the new page and of the old live page (nyspinaldisorders.com)
- `accessibility-statement.json`, `global-settings.json`, `contact.json`, `section-1557.json`, `about.json`, `insurance-forms.json`, `nathaniel-tindel-md.json`, `neel-shah-md.json`, `all-stories.json`: raw CDN responses
- `pdfs/`: the 6 Storyblok-hosted PDFs the site links to (downloaded to check tagging)
- `scripts/`: the fetch, outline and render scripts. They read the token from `.env.local` and never print it.

## 1. Current published text (summary)
The page is a `hero_banner` (heading "Accessibility Statement" plus subheading "Ensuring our website is accessible to everyone") followed by one `section_wrapper` holding 6 `basic_card`s. Each card has a heading and one `richtext`:

| # | Card heading | `basic_card` uid | Gist |
|---|---|---|---|
| 1 | Accessibility Statement | 802d5d35… | NYCSD "strives to ensure" access and "has invested a significant amount of resources"; "dignity, equality, comfort and independence" |
| 2 | Accessibility on nycspinaldisorders.com | 1b6a7bfb… | Says the site offers the **UserWay Website Accessibility Widget**, "powered by a dedicated accessibility server", which "allows [the site] to improve its compliance with WCAG 2.1" |
| 3 | Enabling the accessibility menu | 6076797e… | "click the accessibility menu icon that appears on the corner of the page" |
| 4 | Disclaimer | 513b4850… | "collective moral obligation"; some content "may not have yet been fully adapted to the strictest accessibility standards… not having found… the most appropriate technological solution" |
| 5 | Here for you | 8111b3f8… | "contact us during normal business hours as detailed below" |
| 6 | Contact us | d39fd5f6… | "NYCSD Customer Support", 425 East 79th Street, Suite 1H, New York, NY 10075, compliance@spine-nyc.com, (212) 249-3840 |

SEO blok: the keywords include "UserWay" and "WCAG 2.1". `hero_banner.text` holds "Multiple offices for your convenience", an unused field that never renders.

The old live site (nyspinaldisorders.com/accessibility-statement) shows the same text word for word. Most of it is **UserWay's stock statement template** ("powered by a dedicated accessibility server", "collective moral obligation", "strictest accessibility standards", "most appropriate technological solution", "live with dignity, equality, comfort and independence").

## 2. Claim-by-claim check

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | Hero: "Ensuring our website is accessible to everyone" | Overstated (aspirational) | No site can guarantee access for everyone. Suggest "Our commitment to an accessible website". |
| 2 | NYCSD "strives to ensure that its services are accessible" | Accurate as an aim | Fine as a statement of intent. |
| 3 | "has invested a significant amount of resources" | Unverifiable (template) | Template wording. Real work has been done (see the audit), so state the work instead of the spend. |
| 4 | "dignity, equality, comfort and independence" | Template boilerplate | Not a factual claim. It is UserWay's stock wording. |
| 5 | Domain "nycspinaldisorders.com" (in 5 places) | Inaccurate | The canonical domain is **nyspinaldisorders.com**; the "nyc" domain only redirects. Best fix: don't name a domain at all; say "this website". |
| 6 | The site "makes available the UserWay Website Accessibility Widget… powered by a dedicated accessibility server" | **Inaccurate** | No "userway", accessiBe, AudioEye or EqualWeb code anywhere in `src/` or `public/`. Headless Chrome network capture of the new statement, home and Dr. Tindel pages: requests went only to `nyc-spinal.vercel.app`, `a.storyblok.com` and `api.iconify.design`. No widget element and no third-party script. **The old live site doesn't load UserWay either** (only GoDaddy's `img1.wsimg.com` and `csp.secureserver.net`). The claim is false on both sites. |
| 7 | The widget "allows [the site] to improve its compliance with WCAG 2.1" | Inaccurate / misleading | The accessibility gains came from code and content fixes (docs/ACCESSIBILITY_AUDIT.md Phases A, A2, B, C), not from an overlay. Overlay tools are widely criticised by disabled users and accessibility experts, and the FTC took action in 2025 against an overlay vendor (accessiBe) over its compliance marketing. This context is flagged for counsel, not asserted. |
| 8 | "Enabling the accessibility menu": an icon "on the corner of the page" | **Inaccurate** | No such icon exists (see #6). A user who looks for it will be confused. Remove the card. |
| 9 | NYCSD "continues its efforts to constantly improve" accessibility | Accurate (now provable) | CI fails a build on any WCAG A/AA violation (`scripts/a11y-scan.mjs`, tags wcag2a/2aa/21a/21aa). A nightly run re-checks the published content. |
| 10 | "collective moral obligation…" | Template boilerplate | Not a factual claim. |
| 11 | "some content may not have yet been fully adapted… not having found… the most appropriate technological solution" | Outdated / vague | The specific limitations are now known (section 3) and should be listed. Users can't act on a vague disclaimer. |
| 12 | WCAG 2.1 named as the standard | Accurate version, wrong framing | WCAG 2.1 AA is the audit's target. But the page mentions it only as something the widget helps with, and never says what level the site aims for. |
| 13 | "contact us during normal business hours **as detailed below**" | Inaccurate (incomplete) | The card below lists no hours. The Contact page gives Monday–Friday, 9:00 AM–5:00 PM for both offices. |
| 14 | "NYCSD Customer Support" | Unverifiable | No team by that name appears anywhere else on the site. Say "our office" instead. |
| 15 | Address: 425 East 79th Street, Suite 1H, New York, NY 10075 | Accurate | Matches the footer (`global-settings`) and the Contact page (Upper East Side office). The Flatiron office (19 West 21st Street, Suite 801, New York, NY 10010) isn't mentioned; that's fine for a mailing address. |
| 16 | Email: compliance@spine-nyc.com | Consistent; mailbox unverifiable | The Section 1557, Privacy Policy and Privacy Practice pages use the same address. spine-nyc.com has mail servers (arsmtp.com), but whether this mailbox is monitored is unverifiable. **Client to confirm.** (The Contact page uses schedule@spine-nyc.com for appointments.) |
| 17 | Phone: (212) 249-3840 | Accurate | Matches the footer, the Contact page and both office cards. |
| 18 | "Last updated" date | Missing | The page has none. |
| 19 | Response time for reports | Missing | Nothing says when a person will hear back. |
| 20 | Known limitations: third-party content, PDFs, media | Missing | See section 3. |
| 21 | Alternative formats / help getting information another way | Missing | This matters most for the patient registration PDFs (see section 3). |
| 22 | SEO keywords "UserWay" | Inaccurate | Remove the word. |

### What the site has actually achieved (verified against the audit, TODO.md and published content)
- 0 WCAG 2.1 A/AA failures from axe-core on all 86 pages, at desktop (1366 px) and phone (390 px) widths, with every accordion and menu opened. This runs in CI and nightly.
- Exactly one `<h1>` and no skipped heading levels on every page (enforced in code and in the smoke test). A skip link is the first focus stop. `lang="en"` is set (confirmed in the rendered HTML).
- Keyboard walkthrough of 8 key pages: no traps, visible focus everywhere. 200% zoom (all pages) and 320 px reflow pass. NVDA spot-check passed. Reduced-motion preference respected.
- Interviews on Dr. Tindel's page (confirmed in published content):
  - all 4 radio interviews (`audio_card`) have an on-page transcript (13k–29k characters each)
  - the hosted video (`interview4.mp4`, Kafi Drexel) has a WebVTT captions file and a transcript
  - the 2 TV interview cards (CBS, Today) have on-page transcripts
- 9 animations on Common Diagnoses: click-to-play silent MP4s with visible text captions. There is no autoplay, and Flash/Ruffle is gone.
- About page: the second map now says "Flatiron District" (fixed; the audit's open item is done).

**Caveat:** the audit itself says automated tools catch only part of the problems and that it "is not a legal certification". The screen-reader check was an NVDA spot-check only: no JAWS, no VoiceOver on iOS or macOS, and no testing with disabled users. That's why the revised text says "aim to conform" rather than "conforms".

## 3. Known limitations found (for the statement)

| Item | Where | Finding |
|---|---|---|
| Google Maps embeds | Contact (2), About (2) | Third-party content. Keyboard users need 8–9 Tab presses to get through Google's controls. A focus ring now shows while inside the map. Each office's address is given as text next to its map. |
| YouTube presentations | Dr. Shah's page (2 `card_presentation` links to youtube.com) | Links out to third-party videos. Their captions are controlled by YouTube or the uploader, not by NYCSD. |
| Patient registration forms | Insurance & Forms: `new_patient_registration_tindel.pdf`, `…_shah.pdf` | Text-based, **tagged** (StructTreeRoot and MarkInfo present, `/Lang en-US`, made in Word 2013). But they are **not fillable** (no AcroForm): patients print them and fill them in by hand. Tag quality wasn't checked with PAC or Acrobat. Offer help or alternative formats. |
| Business Associate Agreement PDF | Footer link `nycsd_baa.pdf` | Tagged, text-based, `/Lang en` (Word). |
| Transcript PDFs | Dr. Tindel's page (3 `audio_card` "Read Transcript" links) | Tagged and text-based. They duplicate the on-page transcripts, and that work is in progress (some links are being removed). No statement change is needed either way. |
| Fee schedule | Insurance & Forms "Fee schedule" link | A 16 MB ZIP containing one **1.17 GB JSON file** (`04082025FeeSchedule.json`). It is machine-readable, not readable by people, and impractical for anyone to open. It is also hosted in a **different Storyblok space** (286588373298994). Offer pricing information by phone. The client should confirm what this file is for (price transparency?). |
| CMS model notice PDF | No Surprises Act page | A government document on cms.gov; not under NYCSD's control. |
| Icons | Site-wide | Loaded from api.iconify.design (third-party). They are decorative, so this isn't a user-facing limitation. |

## 4. Proposed revised statement (draft; not entered in Storyblok)
It fits the existing structure: keep the `hero_banner`, keep the `section_wrapper`, and reuse the 6 `basic_card`s (change heading plus richtext). One card is optional. **Placeholders in [brackets] need client input.**

**Hero `heading`** (5e8810ad…): *Accessibility Statement* (unchanged)
**Hero `subheading`** (c4d34824…): *Our commitment to an accessible website*

---
**Card 1: replaces "Accessibility Statement" (802d5d35…)**
Heading: **Our commitment**
> The New York Center for Spinal Disorders wants everyone, including people with disabilities, to be able to use this website to learn about our physicians and services, find our offices, and prepare for a visit. We work to make the site accessible and we keep improving it.

**Card 2: replaces "Accessibility on nycspinaldisorders.com" (1b6a7bfb…)**
Heading: **The standard we aim for**
> We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at Level AA. These guidelines, published by the World Wide Web Consortium (W3C), explain how to make web content easier to use for people who are blind or have low vision, are deaf or hard of hearing, or have motor, speech or cognitive disabilities.
>
> This site does not use an accessibility overlay or widget. Accessibility is built into the site's design and code, so it works with the tools you already use, such as screen readers, screen magnifiers, browser zoom, and keyboard or voice navigation.

**Card 3: replaces "Enabling the accessibility menu" (6076797e…)**
Heading: **What we have done**
> - Every page is tested automatically against WCAG 2.1 A and AA criteria, on desktop and phone screen sizes, each time the site is updated and again every night.
> - Pages have a clear heading structure and a "Skip to main content" link. All menus, accordions and controls can be used with a keyboard and show where the keyboard focus is.
> - The site works at 200% zoom and on narrow screens without sideways scrolling.
> - Images have text alternatives, and text meets colour contrast requirements.
> - Interviews with Dr. Tindel have written transcripts on the page, and the hosted video has closed captions.
> - Animations play only when you choose to play them, have no sound, and come with a written description. The site respects your device's "reduce motion" setting.
> - We have checked key pages with keyboard-only navigation and a screen reader.

**Card 4: replaces "Disclaimer" (513b4850…)**
Heading: **Known limitations**
> Some parts of the site are provided by other companies or are older documents, and may not fully meet the standard:
> - **Maps.** Office location maps are provided by Google Maps. Keyboard users may need several presses of the Tab key to move past a map. Each office's address is also written next to its map.
> - **Videos on other sites.** Some presentations link to YouTube, where captions are controlled by YouTube or the video's publisher.
> - **Patient registration forms.** These PDFs are designed to be printed and filled in by hand. If you can't use them, call us and we will help you complete the form or provide it in another format.
> - **Fee schedule.** The fee schedule is a very large machine-readable data file. For pricing information, call us.
>
> If you find a problem that isn't listed here, please tell us (see below).

**Card 5: replaces "Here for you" (8111b3f8…)**
Heading: **Getting help and other formats**
> If you have trouble using any part of this website, we'll get you the information or service another way, for example by phone, by email, or in an alternative format such as large print. Our office is open Monday to Friday, 9:00 AM to 5:00 PM. [Client: confirm other formats offered, e.g. large print or help completing forms by phone.]
>
> For accommodations during your visit, including interpreters and auxiliary aids, see our [Section 1557 Statement](/section-1557/).

**Card 6: replaces "Contact us" (d39fd5f6…)**
Heading: **Report a problem**
> To report an accessibility problem or ask a question, contact us. Please tell us the page address and what you were trying to do.
>
> New York Center for Spinal Disorders
> 425 East 79th Street, Suite 1H
> New York, NY 10075
> Email: [compliance@spine-nyc.com](mailto:compliance@spine-nyc.com)
> Phone: [(212) 249-3840](tel:+12122493840)
>
> We aim to respond within [2] business days. [Client to confirm the timeframe and who monitors this mailbox.]

**Card 7 (optional, new `basic_card` + `richtext`), or append to card 6:**
Heading: **About this statement**
> This statement was last reviewed on [publish date, e.g. December 2026]. We review it at least once a year and whenever the site changes significantly. Next review: [December 2027].

**SEO blok:** remove "UserWay" from the keywords (for example: "Accessibility Statement, WCAG 2.1 AA, New York Center for Spinal Disorders"). The description is fine as is. The `og_description` is fine.

**Notes on the draft:**
- It names no domain, which avoids the nyc/ny mix-up and still holds if the domain changes.
- The "What we have done" bullets are all backed by the audit and the published content. Don't add "reviewed by a person" for the transcripts unless the client confirms each one was checked by a person (the audit planned AI transcription plus human review).
- Plain language. No "conforms"/"compliant" wording, no legal conclusions.
- Rich-text links: `/section-1557/` follows the site's trailing-slash URLs. A `tel:` link on the phone number helps mobile users.

## 5. Needs client or legal review
1. **Conformance wording.** Recommended: "aim to meet WCAG 2.1 Level AA". Counsel should decide whether to say more (for example "substantially conforms"). Note: HHS's 2024 Section 504 rule adopts WCAG 2.1 AA for the websites of recipients of HHS federal financial assistance, with compliance dates in May 2026 (15 or more employees) and May 2027 (fewer). Whether and how that applies to this practice (Medicare/Medicaid participation, staff count) is a legal question, not asserted here. ADA Title III has no codified web standard. Courts and DOJ guidance generally point to WCAG.
2. **Removing the UserWay claim.** It is false on both the old and the new site, so removing it lowers risk. Counsel may want to know it has been published on the live site.
3. **Response time and owner.** Who monitors compliance@spine-nyc.com, and what turnaround can the practice commit to?
4. **Alternative formats and help.** Which formats can staff actually provide (large print, help completing forms by phone, an accessible electronic form)?
5. **Section 1557 page:** the published text still contains the placeholder **"[insert contact number/email]"**. Also confirm whether a Section 1557 coordinator must be named, and whether the required notice and taglines are posted. Out of scope for this statement, but linked from the proposed card 5.
6. **Fee schedule file:** confirm its purpose (machine-readable price transparency file?) and whether a human-readable alternative is required or offered.
7. **Transcripts:** confirm they were checked by a person before calling them accurate.
8. **Review date:** whether the practice commits to an annual review.

## 6. Side findings (outside the statement, noticed while checking)
- **Home page `<title>`** is "Meet Dr. Neel Shah – Board-Certified Orthopedic Spine Surgeon | NY Spinal Disorders". The `home` story's SEO title appears to have been copied from Dr. Shah's page.
- The **footer "sitemap" link** points to `https://nyspinaldisorders.com/api/sitemap.xml`, which returns 404 on the current live site.
- `feeschedule.zip` lived in another Storyblok space (286588373298994). Resolved 2026-12-28: it's now copied into this space and the link points there.


---

## Appendix: current statement text (as published 2026-12-18)

```text
<hero_banner> uid=143e591f-57b4-41cf-9917-df2cbd853509
  text (richtext):
    Multiple offices for your convenience 
    
  opacity: 20
  <heading> uid=5e8810ad-eee5-42a2-abbf-bbb2d19bd112
    title: Accessibility Statement
    variant: section-hero
  <subheading> uid=c4d34824-e5f5-45f9-98e3-2a4e43b3e734
    size: lg
    title: Ensuring our website is accessible to everyone
<section_wrapper> uid=a15f7296-8651-46de-8212-25ea412de4fb
  gap: md
  label: Accessibility Statement
  width: default
  spacing_vertical: py-24
  background_image_opacity: 100
  <basic_card> uid=802d5d35-3fba-4b05-a159-53c32ca91183
    layout: default
    heading: Accessibility Statement
    variant: section
    <richtext> uid=acb74e1d-32de-46a8-85ba-753a56ee55fb
      text (richtext):
        The New York Center for Spinal Disorders (NYCSD) strives to ensure that its services are accessible to people with disabilities. NYCSD has invested a significant amount of resources to help ensure that its website is made easier to use and more accessible for people with disabilities, with the strong belief that every person has the right to live with dignity, equality, comfort and independence.
        
      max_width: max-w-none
  <basic_card> uid=1b6a7bfb-8493-407d-b2d0-85b6461ffd64
    layout: default
    heading: Accessibility on nycspinaldisorders.com
    variant: section
    <richtext> uid=85e9a31b-4e0e-48c8-8b7d-b8a00a666edd
      text (richtext):
        nycspinaldisorders.com makes available the UserWay Website Accessibility Widget that is powered by a dedicated accessibility server. The software allows nycspinaldisorders.com to improve its compliance with the Web Content Accessibility Guidelines (WCAG 2.1).
        
      max_width: max-w-none
  <basic_card> uid=6076797e-6a18-44bb-8a6a-dbd6aca35d21
    layout: default
    heading: Enabling the accessibility menu
    variant: section
    <richtext> uid=211f7b6d-7e66-4d0a-b373-d61b95196375
      text (richtext):
        The nycspinaldisorders.com accessibility menu can be enabled by clicking the accessibility menu icon that appears on the corner of the page. After triggering the accessibility menu, please wait a moment for the accessibility menu to load in its entirety.
        
      max_width: max-w-none
  <basic_card> uid=513b4850-a9c4-4742-aa4c-6ae8b756a811
    layout: default
    heading: Disclaimer
    variant: section
    <richtext> uid=17d3b277-3cbd-4c6d-8179-36c29b8d25f0
      text (richtext):
        NYCSD continues its efforts to constantly improve the accessibility of its site and services in the belief that it is our collective moral obligation to allow seamless, accessible and unhindered use also for those of us with disabilities.
        Despite our efforts to make all pages and content on nycspinaldisorders.com fully accessible, some content may not have yet been fully adapted to the strictest accessibility standards. This may be a result of not having found or identified the most appropriate technological solution.
        
      max_width: max-w-none
  <basic_card> uid=8111b3f8-104f-4dd3-9661-f0b0cdc060da
    layout: default
    heading: Here for you
    variant: section
    <richtext> uid=f7abe47a-d973-4dac-9242-5c201b0f5ff1
      text (richtext):
        If you are experiencing difficulty with any content on nycspinaldisorders.com or require assistance with any part of our site, please contact us during normal business hours as detailed below and we will be happy to assist.
        
      max_width: max-w-none
  <basic_card> uid=d39fd5f6-21dc-4c67-affb-7239ea283a11
    layout: default
    heading: Contact us
    variant: section
    <richtext> uid=e38f13aa-9a90-4750-910b-ae060bbd805f
      text (richtext):
        If you wish to report an accessibility issue, have any questions or need assistance, please contact NYCSD Customer Support as follows:  
        New York Center for Spinal Disorders 
        425 East 79th Street, Suite 1H 
        New York, NY 10075 
        Email: compliance@spine-nyc.com [mailto:compliance@spine-nyc.com] 
        Phone: (212) 249-3840
        
      max_width: max-w-none

```
