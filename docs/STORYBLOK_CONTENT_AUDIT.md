# Storyblok content model: audit and target model

**Status:** Phase 1 done (2026-12-20); Phase 0 signed off. Target model drafted 2026-12-19; Bryan's first review folded in the same day. Bryan's second review folded in the same day; no questions are open. Nothing in Storyblok or the code has changed for Phases 1–6 yet.

**Data:** working space 296154492299094; the committed schema snapshot in `storyblok/schema/` (80 components, 5 folders); all 87 stories, drafts included, read 2026-12-19.

**Goal:** editors pick a purpose-built block for each job; every block in the library is in use; folders and allow-lists mean the "Add block" menu only offers what fits. The live site looks the same before and after every phase.

## Principles this plan follows

| Principle | What it means here | Source |
|---|---|---|
| Atomic design | Atoms (heading, button, image) combine into molecules (cards, heading groups), which combine into organisms (sections). Content types are the templates; stories are the pages. | Brad Frost, *Atomic Design*; Storyblok content-modeling docs |
| Name by function, not by page | "Card grid", not "Home doctors section". A block earns its place by being reused. | *Atomic Design*, ch. 4–5 |
| No mega blocks, no one-offs | A block gets a field only when two or more real uses need it. Variation is done by composing smaller blocks, not by stacking options. | Bryan's brief; Storyblok blocks docs |
| Composition through blocks fields | Each blocks field says exactly which blocks it accepts (by folder or by name), so composition stays guided. | Storyblok blocks docs |
| Shared option lists in datasources | Colours and other shared choices come from datasources (already true: 5 colour datasources). | Storyblok content-modeling docs |
| Editor experience | Display names, a preview field, help text and a thumbnail on every block. | Storyblok blocks docs |
| One name everywhere | A block's technical name (lower case, underscores), its display name, its React component and its component-map entry use the same words, so nobody translates between them. A technical name that doesn't fit is renamed (change 12), not hidden behind a different display name. | Bryan's decision, 2026-12-19 |
| Schema in version control | Every Storyblok schema change is pulled into git (`npm run schema:pull`) and reviewed as a diff. | Storyblok CLI docs; our own `schema:pull` |

Four of Bryan's ten source links returned 404 (the React, Next.js and atomic-design tutorials, and the CLI-sync tutorial). Their guidance is covered by the other sources and by the schema properties already visible in `storyblok/schema/`.

## Target library at a glance

**Four folders** (decided 2026-12-18), mapped to atomic levels:

| Folder | Atomic level | Where its blocks can go |
|---|---|---|
| **Content types** | templates | creating stories |
| **Sections** | organisms | the page body only |
| **Elements** | atoms and molecules | inside sections, columns, cards |
| **Globals** | site-wide organisms | the global-settings story, the SEO field |

"Depreciated" stays as a holding folder (decided 2026-12-18) for the old templates until they're deleted.

### Sections (organisms): what editors can add to a page

| Display name | Technical name | Status | What it's for |
|---|---|---|---|
| Hero | `hero` | unchanged | Home-page hero with background image and two calls to action |
| Hero banner | `hero_banner` | unchanged | Title banner at the top of inner pages |
| **Card grid** | `card_grid` | **new** | Optional header, then cards in 1–4 columns or a stack, then optional closing content |
| Two columns | `two_columns` (renamed from `layout_2_columns`) | promoted to a section | Two columns of elements |
| Logo list | `logo_list` | promoted to a section | Partner or affiliation logos |
| Feature banner | `feature_banner` | promoted to a section | Header plus a row of icon-and-text features |
| Featured card | `featured_card` | promoted to a section | One large image-and-text card with a button |
| CTA banner | `cta_banner` | promoted to a section | Call-to-action panel with margin around it |
| CTA section | `cta_section` (renamed from `mega_cta_banner`) | unchanged otherwise | Full-width call to action, no margin around it |
| Conditions page | `conditions_page` | refiled | Listing of condition stories (legacy template) |
| Procedures page | `procedures_page` | refiled | Listing of procedure stories (legacy template) |

**Every section gets the same "Style" tab:** background colour, background image, image opacity, width, vertical spacing, gap and text alignment, plus an editor-only `label`. These are Section's 7 fields today, copied with identical option values. Storyblok has no field inheritance, so a script copies them, and the schema check gains a rule that every section's Style tab matches.

**Exception, found in Phase 1 (2026-12-20):** sections that hold a single block (Two columns, Feature banner, Featured card, CTA banner) leave out `gap`. There's nothing for it to space apart, and Two columns already has a `gap` field of its own (the space between its columns), so the names would clash. Card grid and Logo list keep it, because they stack a header and content. Editors see 6 style fields on single-block sections and 7 on the others.

### Elements (atoms and molecules)

| Group | Blocks (display name and technical name) |
|---|---|
| Atoms: text | Heading `heading`, Subheading `subheading`, Rich text `rich_text`, List item `list_item` |
| Atoms: actions | Button `button`, Link `link` |
| Atoms: media | Icon `icon`, Media block `media_block`, Map `map`, Table `table` |
| Molecules: headers | Heading group `heading_group` |
| Molecules: cards | Card `card`, Treatment card `treatment_card`, Featured doctor card `featured_doctor_card`, Simple doctor card `simple_doctor_card`, Thumbnail card `thumbnail_card`, Media card `media_card`, Audio card `audio_card`, Image card `image_card`, Link card `link_card`, Stat `stat`, Icon text `icon_text`, Accordion card `accordion_card` |
| Molecules: layout | Grid `grid` (nested use only), Accordion group `accordion_group`, Accordion item `accordion_item`, Accordion content `accordion_content`, FAQ item `faq_item` |
| Kept, unused | Location `location`, Physician `physician` (a content type; moves to Content types) |

Renamed blocks are listed in change 12.

### Globals
Header `header`, Header item `header_item`, Sub menu item `sub_menu_item`, Footer `footer`, Footer link `footer_link`, Footer location `footer_location`, Social icon `social_icon`, SEO `seo`.

### Content types
Page, Condition, Procedure, Physician (kept, unused), and a new **Global settings** type `global_settings` (change 9, Phase 6).

## Change list

### New block

**1. `card_grid` ("Card grid")** — replaces 15 of the 27 Sections.

| Field | Type | Allowed blocks / options |
|---|---|---|
| `header` | blocks | Heading group |
| `items` | blocks | the cards listed under Elements, plus Stat and Accordion card |
| `layout` | option | grid / stack |
| `columns_mobile`, `columns_tablet`, `columns_desktop` | option | 1–4 (the same breakpoints `grid` uses today, so the migration is one-to-one) |
| `item_gap` | option | the values `grid.gap` has today |
| `closing` | blocks | Rich text, Media block, Button |
| Style tab | — | the shared section fields |

It covers three patterns:
- **Heading plus card grid:** 7 uses (Home ×3, Common Diagnoses ×2, Our Doctors, About).
- **Policy pages as stacked cards:** 6 uses (`layout: stack`, 1 column).
- **Accordion lists:** 2 uses (Common Diagnoses).

**Atomic check:** the grid's look comes from its items. It knows nothing about doctors, policies or FAQs, and its only options are layout, column counts and the gap.

### Existing blocks to change

**2. `layout_2_columns` → section, renamed `two_columns` ("Two columns").**
- Add the Style tab.
- When placed in the page body, it renders through `SectionShell`. When nested in a card, it renders as now.
- Replaces 9 Sections outright, plus parts of the 2 mixed sections.

**3. `logo_list` → section ("Logo list").**
- Add the Style tab.
- Add a `header` field (Heading group, the same as Card grid). Home's Section holds a Heading group above the logos today.
- Its existing `heading` text field stays for the small label above the logos.

**4. `feature_banner`, `featured_card`, `cta_banner` → sections.**
- Add the Style tab to each.
- No other field changes.
- `feature_banner.headings` is restricted to Heading group from now on. It's the only use today, and it matches the `header` convention.

**5. `basic_card` absorbs `section_card` (consolidation).**
- **Why:** the two schemas are identical (icon, heading, body, layout, background, shadow), and the code differs in only three spots:
  - the heading is section-size, not card-size
  - the icon is 24 px instead of 28 px
  - the indented body has 4 px different padding
- **Change:** `basic_card` gains `heading_size` (card / section), which drives all three spots, so each card keeps its exact look.
- **Migration:** the 13 `section_card` instances on 5 pages become `basic_card` with `heading_size: section`.
- **Then:** delete `section_card`.

**5b. Dr. Shah's publication and presentation cards merge into Card too** (decided 2026-12-19).
- **The 5 publication cards** become Cards with the default layout: heading plus a Rich text body.
- **The 4 presentation cards** become Cards with an icon, the "indent body" layout, and a body of Rich text plus a Link block. "Watch Video" becomes an ordinary Link block, so its text and target are editable.
- **Visible change** (approved from the comparison screenshots): the standard card look, meaning larger body text, roomier paragraphs and the tinted icon box.
- **Then:** delete `card_publication` and `card_presentation`.

**What the merges do to the editor's card choices.** Bryan's condition was that Card mustn't turn into a mega block.

| | Today | After changes 5 and 5b |
|---|---|---|
| General-purpose card blocks in the "Add block" menu | 4 (`basic_card`, `section_card`, `card_publication`, `card_presentation`) | **1** (Card) |
| Fields on Card | 6: icon, heading, body, layout, background colour, shadow | **7:** the same plus `heading_size` |
| Choices inside those fields | layout 3, background 6 colours, shadow on/off | the same plus heading size 2 (card / section) |
| New fields added by merging Dr. Shah's cards | — | **none:** both are expressed with fields Card already has |

- **Why this isn't a mega block:** every field is independent (no field only matters when another has a certain value), each has 2–6 choices, and all 7 are already in use across the site's 138 cards.
- **The comparison:** the warning sign of a mega block is a dozen-plus fields with switches that turn others on and off. Card stays well short of that.
- **The trade-off:** one more field (`heading_size`) in exchange for three fewer blocks to choose between.

**Card combinations actually in use** (116 Cards, 13 Section cards and Dr. Shah's 9, drafts included):
- Cards: 91 default layout without an icon, 4 default with an icon, 14 indent body, 7 stack icon; Section cards: 12 default, 1 indent body
- background: white for most, then light blue and gradient, and a few with none; 4 of the 6 values are used

**6. `heading_section` becomes the one way to head a section ("Heading group").**
- **Today:** loose Heading and Rich text blocks sit at the top of 5 Sections, in 3 different combinations.
- **Change:** the migration wraps them into a Heading group: headings plus intro text. Card grid, Logo list and Feature banner all use it as their header.
- **Spacing risk:** the Heading group's internal spacing may differ from the section gap. The screenshot comparison catches this, and the Heading group's `gap` option is tuned to match.

**7. `page.body` allow-list.**
- **Today:** it allows only 4 blocks, but stories bypass it.
- **Change:** it becomes "the Sections folder".

**8. Tighter allow-lists on the remaining open fields.**
- `sub_section.body` accepts anything today. It's restricted to Rich text, Table, Card (which replaces the publication and presentation cards) and Grid.
- `grid.items` and the column fields keep folder-based lists, set to Elements.
- `faq_item` and `accordion_item` stay in Elements, with no deny list (decided 2026-12-28): the only rule is that nothing but a section can be added directly to a page.

**9. Global settings content type** (decided 2026-12-19: do it).
- **Today:** the header and footer live in a `page` story's body, so the page body can't be strict without also allowing Header and Footer.
- **Change:**
  - add a `global_settings` content type with `header` and `footer` fields
  - convert the one story
  - adjust the few lines in `SiteShell.jsx` / `storyblok-server.js` that read it

**10. Display names, preview fields, help text and thumbnails for every block.**
- **Preview field:** the field shown in the block list, such as a card's heading or a section's `label`, so stacked blocks are recognisable without opening them.
- **Help text:** a one-line description on the style fields.
- **Thumbnails:** screenshots of each block as it actually appears on the site, uploaded to assets and linked to the block. Blocks with no live use (Location, Physician) get none (decided 2026-12-19).

**11. Fix the datasource typo** (decided 2026-12-19). `headling-colors` becomes `heading-colors`.
- **Why it's safe:** only Heading's `color` field uses it, and stories store the colour value rather than the datasource name, so no content changes.
- **Steps:**
  1. Create `heading-colors` with the same entries.
  2. Point the field at it.
  3. Check that the editor shows the same choices.
  4. Delete the old datasource.

**12. Renames so every name matches** (decided 2026-12-19: "one name everywhere").

| Today | Becomes | React component |
|---|---|---|
| `layout_2_columns` | `two_columns` | `TwoColumns` |
| `mega_cta_banner` | `cta_section` | `CtaSection` |
| `heading_section` | `heading_group` | `HeadingGroup` |
| `basic_card` | `card` (after the unused depreciated `card` is deleted) | `Card` |
| `section_card` | merged into `card` (change 5) | — |
| `card_treatment` | `treatment_card` | `TreatmentCard` |
| `card_featured_image` | `image_card` | `ImageCard` |
| `card_publication`, `card_presentation` | merged into `card` (change 5b) | — |
| `sub_section` | `accordion_content` | `AccordionContent` |
| `richtext` | `rich_text` | `RichText` |
| `table_section` | `table` | `Table` |

`cta_banner` keeps its name (decided 2026-12-19). React files that don't match today are renamed too: `AccordianGroup.jsx` (misspelled) becomes `AccordionGroup.jsx`, `CTABanner.jsx` becomes `CtaBanner.jsx`, and `MegaCTABanner.jsx` becomes `CtaSection.jsx`.

**One unavoidable exception:** the `link` block's React component can't be called `Link`, because that's Next.js's own link component. It stays `LinkBlok`.

**Renaming is tested before it's relied on.** Storyblok's docs say a technical-name change updates stories and takes a few minutes to spread. They don't say whether published versions are covered, so:
1. **Test first:** rename a scratch block used in a published scratch story, then confirm through the API that both the draft and the published content carry the new name.
2. **During the switch,** the code accepts both the old and new names, so the live site keeps working either way.
3. **After each rename,** `npm run schema:pull` records it in git, and a script confirms no story still uses the old name.
4. **Only then** is the old name removed from the code.

**If published versions don't update,** the fallback is to republish the affected pages. The script lists them.

**13. Icons on phones: tried and dropped** (2026-12-20). Stacking icons above their text below 768 px (Card's "indent body" and the three icon-text styles) was built and compared in screenshots. Bryan judged that it created more visual problems than it solved, so the layouts keep the icon beside the text.

### Consolidations considered

| Candidates | Recommendation | Why |
|---|---|---|
| `section_card` + `basic_card` | **Merge** (change 5) | Same schema; a one-option difference |
| `card_publication` + `card_presentation` → Card | **Merge** (change 5b, decided 2026-12-19) | Card expresses both with its existing fields; 2 fewer blocks |
| `cta_banner` + `mega_cta_banner` | Keep both | Different organisms: a panel inside a section versus a full-width band. Merging needs a mode switch that changes almost everything, which is the mega-block pattern. Display names make the difference clear. |
| `hero` + `hero_banner` | Keep both | Different layouts: the home hero has dark overlays, a pattern and two CTAs; the page banner is a title band. |
| `accordion_card` + `accordion_group`/`accordion_item` | Keep both | Different behaviour: independent cards in a grid versus a one-open-at-a-time group with icons. |
| `featured_doctor_card` + `simple_doctor_card` | Keep both | Different contexts (overview grid versus sidebar profile) and different fields. |
| `link_card`, `thumbnail_card`, `stat`, `icon_text`, `list_item` | Keep | Each is a distinct, reused molecule or atom. |
| `grid` | Keep, nested use only | Still needed inside columns and cards (8 pages). Card grid replaces it at section level. |
| `hero` button fields (`button_1_*`, `button_2_*`) | **Later, optional** | The Button atom would be the atomic approach, but the hero's buttons are styled by hand. Converting means matching that style first. One use; low value now. |

### Deletions (Phase 5, each confirmed first; deleted blocks go to the Trashcan)
- `section_wrapper`: once 0 stories use it.
- `section_card`: after change 5.
- `card`, `column`, `columns`: depreciated, 0 uses (re-checked 2026-12-19). `card` goes first, so that `basic_card` can take the name.
- `card_publication`, `card_presentation`: after change 5b.
- **Fields:** `procedure.meta_description` and `procedure.meta_keywords`. The site reads metadata only from the SEO block; on all 28 procedures the values match it (ALIF's keywords differ only by a stray space). Conditions already lost these fields; their old values remain stored in content, harmlessly. Decided 2026-12-22.

**Result:** 54 blocks sit outside the depreciated folder today, and 52 afterwards: `faq_item` moves out of depreciated and `card_grid` is added, while `section_wrapper`, `section_card`, `card_publication` and `card_presentation` go. The gain is clarity rather than count: every block is filed, named, previewed and scoped, and editors choose sections by purpose.

### Deliberately not changed
- **Field names that break the conventions:** for example `borderRadius`, `postOpCare`, and `heading` vs `title` vs `headline`. Unlike a block rename, a field rename doesn't carry existing values across, so each one is a content migration for no visible gain. New fields follow snake_case and use `heading` / `text` / `link`. A later pass is possible if you want it.
- **Hidden condition and procedure fields** stay hidden (decided 2026-12-18).
- **`appointment_page`** and its draft are kept (decided 2026-12-18).

## How each of today's 27 Sections migrates

| Page (Section #) | Today | Becomes |
|---|---|---|
| Home #1 | Heading group + Logo list, background image | **Logo list** (header = Heading group) |
| Home #2, #3 | Heading group + Grid of doctor / treatment cards | **Card grid** |
| Home #4 | Two columns | **Two columns** |
| Home #5 | Heading group + Grid of media cards + Feature banner, one background image | **Card grid** (with the background image) followed by a **Feature banner** section on plain white: option B1, decided 2026-12-19. The extra ~140 px between them is tuned with the existing spacing options during the screenshot review. |
| Common Diagnoses #1 | 2 Heading groups + Grid of cards | **Card grid** (header holds both) |
| Common Diagnoses #2, #3 | Heading + Rich text + Grid of accordion cards | **Card grid** (header = Heading group with intro) |
| Common Diagnoses #4 | Heading + Grid of cards | **Card grid** |
| Our Doctors | Rich text + Grid of doctor cards + Rich text | **Card grid** (intro in header, closing text in `closing`) |
| About #1 | Heading + Grid of location cards + Media | **Card grid** (Media block in `closing`) |
| About #2, Contact, Got Your Back, Insurance & Forms, Minimally Invasive, Before Your Visit, both doctor pages | Two columns | **Two columns** |
| Legal Disclaimer, No Surprises Act, Privacy Policy, Notice of Privacy Practices, Section 1557, Accessibility Statement | Stacked cards | **Card grid**, `layout: stack` |
| Spine 101 | Two columns + a card of link buttons | **Two columns** + **Card grid** (1 column, one card) |
| Disc Replacement | Two columns, Grid of 2 cards, Featured card, Two columns, CTA banner | 5 sections: **Two columns**, **Card grid**, **Featured card**, **Two columns**, **CTA banner**, all with the same background, spacing tuned to match |

## Phases

| Phase | What | Changes the live site? | Proof |
|---|---|---|---|
| **0** | This plan, reviewed and approved | no | — |
| **1** | Code only: `SectionShell`, section rendering for the promoted blocks, `CardGrid`, `basic_card.heading_size`, Logo list `header`. Old content keeps rendering as it does today. | no | identical HTML for all 87 pages before and after |
| **2** | Naming: test a rename on a scratch block; code accepts old and new names; rename the blocks in change 12; fix the datasource typo (change 11); rename the React files | no | the API shows no story using an old name (draft and published); schema diff reviewed |
| **3** | Storyblok schema by script (dry run first): create `card_grid`; add the Style tab and new fields; allow the new sections in the page body | no (schema only) | `npm run schema:pull` diff reviewed; schema check passes |
| **4** | Content migration as **drafts**: 27 Sections, 13 Section cards, Dr. Shah's 9 publication and presentation cards, loose headings into Heading groups | only after publishing | page text unchanged; screenshots of the 19 pages at desktop and phone; accessibility and heading checks; Bryan's Visual Editor review; publish (pages with pending edits left as drafts and listed) |
| **5** | Retire `section_wrapper`, `section_card`, `card_publication`, `card_presentation`, `card`, `column`, `columns` (confirmation first) | no | 0 uses; code removed; checks pass |
| **6** | Four folders, allow-lists on every blocks field, display names, preview fields, help text, thumbnails; Global settings type | no | script confirms all existing content is allowed where it sits; schema diff reviewed |

**Effort:** about 4 sessions (Phases 1–2, Phase 3, Phase 4, Phases 5–6).

### Progress

- **Phase 1** done 2026-12-20 (`739baab`): 87/87 pages identical.
- **Phase 2** done 2026-12-21. A rename through the Management API only updates content with `?update_content=true`; without it, stories and allow-lists keep the old name. With it, drafts, published versions and allow-lists switch within 30 seconds, and pending drafts stay unpublished (tested on throwaway items). The code accepted both names during the switch and was merged to `main` before the renames. 8 blocks renamed (196 uses in drafts, 196 published, 9 allow-list entries; 0 old names left). `basic_card` → `card` waits for Phase 5. 87/87 pages identical.
- **Phase 3** done 2026-12-21 (`c59d708`): `card_grid` created; Style tab on the 5 promoted blocks (Two columns' "Styling" tab renamed "Columns"; CTA banner's `background` labelled "Box background" next to the new "Section background"); Logo list `header` and `gap`; `basic_card.heading_size`; page body allows the 6 new sections; `heading.color` uses `heading-colors` (`headling-colors` deleted in Phase 5). All additive.
- **Phase 4** drafts saved 2026-12-21, published 2026-12-22 (English only; Spanish stays unpublished). The live stand-in matched the local build on all 19 pages. 19 pages: 27 Sections became 32 purpose-built sections (Home #5, Disc Replacement and Spine 101 split as planned); 13 Section cards and Dr. Shah's 9 cards became Cards (Spanish translations carried over). Schema additions needed by the migration: a `label` (editor note) on the six section blocks; Heading group's `headings` also accepts Rich text, so a loose heading plus intro paragraph is wrapped without changing typography (its older `intro` field renders differently); no one-item limit on Card grid's header. Leftover `heading` / `subheading` / `text` values on 7 Sections (fields Section no longer has, never rendered) were dropped. Proof on a local server build, draft versus published: text identical apart from 2 "Watch Video" links; 15 of 19 pages pixel-identical on desktop and phone; Home +48 px, Disc Replacement −64 px, Spine 101 −48 px, Dr. Shah's publications panel restyled (all planned); heading structure identical on all 19; axe 0 violations on 38 page views.
- **Review fixes** 2026-12-22 (`preview`, after Bryan's review of the Phase 4 drafts): list item icons keep 24 px; thumbnail pictures fill the card on phones; hero banner title 36 px and subtitle 20 px on phones (hero banners only); the logo row centres any number of logos; treatment cards left-aligned; Procedure info shows its text (the template read `text`, but List item stores `label`, so it was empty on all 28 procedure pages); Logo list field `heading` shown as "Logos caption"; phone text alignment rule (README, "Text alignment on phones"). Desktop pixel-identical apart from the intended changes; the 14 texts still centred on phones are the ones chosen to stay centred.
- **Phase 5** done 2026-12-22. Re-checked first: 0 uses of each block in drafts and published content. `section_wrapper` removed from the page body allow-list; deleted (to Storyblok's trash) `section_wrapper`, `section_card`, `card_publication`, `card_presentation`, the depreciated `card`, `column` and `columns`, the `headling-colors` datasource, and the procedure fields `meta_description` and `meta_keywords` (SEO lives in the `seo` field). Then `basic_card` renamed to `card` with `update_content` (138 uses in drafts and published; 0 `basic_card` left; Card grid's allow-list follows). Their last schemas are in `docs/storyblok-schema-archive/`, and their React files are deleted. 87/87 pages identical; axe 0 issues on 172 page views.
- **Phase 6, labels** done 2026-12-22 (decided by Bryan: a label on every section block, first in its fields, as the preview text). All 9 section blocks now have an optional `label` at position 0 with the same help text, and `preview_field: label`; Hero, Hero banner and CTA section gained the field, Logo list's moved up from a tie with Header. No other field changed (checked field by field); no component renders `label`. 29 of 54 sections had no label; on 2026-12-23 Bryan asked for them to be filled with each section's heading and published. Done for all 29 (4 sections without a Heading block were labelled by what they show); only labels changed, Spanish stayed unpublished.
- **Phase 6, the rest** done 2026-12-23:
  - **Folders:** the existing folders renamed (`NestableBlocks` → Elements, `LayoutBlocks` → Sections, `GlobalBlocks` → Globals, `PageTemplateBlocks` → Content types), and 17 blocks moved so each sits in its folder (`faq_item` out of depreciated; `social_icon` to Globals; `physician` to Content types; the listing pages to Sections).
  - **Allow-lists:** Page body = the Sections folder; Hero body, Two columns' columns, Card body, Grid items and Accordion item content = the Elements folder; Accordion content body = Rich text, Table, Card, Grid. Storyblok's schema also has deny lists, but how they combine with a folder allow-list wasn't tested, so FAQ item and Accordion item still appear in the general Elements menus (Accordion item already did). Existing content outside the new lists (it still renders and stays editable): Header and Footer in the global-settings Page body (until that story is converted), the draft appointment page, and one Two columns nested in a Card on Got Your Back (the book cover row).
  - **Display names** on every block in use (49 changed), **preview fields** on 30 (each element's own heading or title; Media block its caption), consistent **help text** on the section Style fields, and a `label` on Heading group (filled with its heading on all 16 and published) and Rich text (left empty).
  - **Global settings** content type `global_settings` (`header`, `footer`, one each). Code reads it and still accepts the old Page shape; the two render identically. The `global-settings` story was converted on 2026-12-24, after `main` had the code (`6d42429`): its one Header and one Footer moved unchanged into the new fields (the Page's empty `seo` list was dropped), published in English only. The stand-in rebuilt, and Home, About and Contact are identical to before apart from the build id.
  - **Editor markers** added to 12 components that had none (List item, Map, Thumbnail card, Media card, Simple doctor card, Accordion group, Header item, Sub menu item, Footer link, Footer location, Conditions and Procedures pages): clicking them in the Visual Editor now selects them. Editor mode only; the export is identical on 87/87 pages.
  - **Thumbnails:** screenshots of 45 blocks as they appear on the site (local server build in editor mode), uploaded to the asset folder "Block thumbnails" and set as each block's preview image. None for Location, Physician, Icon (only stored in Card's icon field) or SEO. The capture script was added to the repo on 2026-12-28 as `npm run thumbnails` (README, "How the block library is organised").
- **FAQ item and Accordion item folder** (2026-12-28): briefly moved to a separate "Child blocks" folder; Bryan moved them back to Elements the same day and removed the folder. They stay in Elements (see change 8).
- **Story list** (2026-12-28, approved by Bryan, published): `conditions_page` and `procedures_page` each bundled a hero, a search box and a hand-picked story list into one block, with hard-coded headings, and All Conditions listed only 8 of the 36 published conditions (28 were reachable only from the sitemap or, for 3, from Home). Replaced on both pages by a Hero banner plus one new section, Story list (`story_list`, Sections), with optional Story list groups (`story_list_group`, Elements). Story list fills itself on the server with every published story of its type, A to Z, so new conditions appear without editing the page. Not a content type: these are two ordinary pages that need what Page gives (SEO, other sections around the list). Spanish translations of the old blocks' text moved to the new fields. Checked on a local server build before publishing: 36 and 28 cards, every link 200, headings h1 → h2 → h3 with no skips, search and its screen-reader count, editor markers on the list and each group, no console errors; the static export with the new code matched the live stand-in on all 86 pages before publishing. Found on the way: Hero banner's 40% and 100% opacity options had no CSS (now safelisted). Published in English only (Spanish stays unpublished) after `main` had the code; live: 36 and 28 cards, every link 200, axe 0 issues on desktop and phone, the other 84 pages unchanged. Then, with 0 uses left in drafts and published content, `conditions_page` and `procedures_page` were deleted (to Storyblok's trash; schemas in `docs/storyblok-schema-archive/`), along with their templates and the relation resolving they alone needed; the export still matches the live site on all 86 pages.

## Open questions
- **Rich-text fields can embed any block:** fields with no block restriction (Rich text's text, Condition description, overview and patient info, Heading group intro, the transcripts, Image card text) probably offer every block through the editor's insert-block button, and the site's rich-text renderer has no resolver, so an embedded block wouldn't show. No content does this today. Not yet tested in the editor.

## Decided 2026-12-28
- **Section headers stay as they are** (no flattening): a section's Header field keeps taking a Heading group.
- **Child items stay in Elements** (FAQ item, Accordion item, Story list group): no separate folder, as long as nothing but a section can be added directly to a page.
- **Got Your Back's nested Two columns** (a section inside a Card, the book cover row) stays as it is: not worth fixing now.
- **Listing pages:** a shared section block (Story list), not a shared content type; published directly rather than as drafts for review.

## Decided 2026-12-19 (Bryan's review)
- **Dr. Shah's publication and presentation cards:** merge into Card (change 5b). Condition: Card mustn't become a mega block, so it gains one field and no others.
- **Home #5:** option B1. Split into a Card grid and a Feature banner section on plain white.
- **Icons stack above text on phones** (change 13): decided 2026-12-19, then dropped on 2026-12-20 after the screenshot review.
- **`cta_banner` keeps its name;** the full-width one becomes `cta_section`.
- **Global settings content type:** yes, in the folders phase (now Phase 6).
- **Thumbnails:** none for blocks with no live use (Location, Physician).
- **Datasource typo:** fix it (change 11).
- **Card grid's `footer` becomes `closing`,** so it isn't confused with the site footer.
- **Display names match technical names,** and React components and the component map use the same words (change 12).
  - "Hero banner" stays, since "hero" tells editors where it goes on a page.
  - "Heading group" and "Accordion content" are approved.

## Findings behind the plan (from the 2026-12-17 audit, re-checked 2026-12-19)
- **Section (`section_wrapper`)** is used 27 times on 19 pages, with 17 different child combinations. Its fields are visual settings only. Editors assemble every section from generic parts, and nothing names what kind of section it is.
- **Promoted blocks** (`cta_banner`, `feature_banner`, `featured_card`, `logo_list`) are purpose-built but today appear only inside a Section.
- **`section_card` duplicates `basic_card`** (see change 5).
- **Loose headings:** Heading and Rich text sit loose at the top of 5 Sections in 3 combinations, while 5 others use a Heading group for the same job.
- **The page body allow-list is bypassed** by the global-settings story (Header, Footer) and the two listing templates.
- **`sub_section.body` accepts any block.**
- **Unused depreciated blocks** `card`, `column` and `columns` are still in the code's component list. The schema check warns about this.
- **Hidden content:** see 2b below (unchanged decision).

### 2b. Content entered but never shown (templates ignore these fields)
| Field | Filled in | Rendered |
|---|---|---|
| Condition: treatment, post care, non-surgical options | 28 of 36 | no |
| Condition: FAQs (rich text with embedded faq_item) | 25 of 36 | no |
| Condition: description, image | 8 of 36 | no |
| Procedure: non-surgical options | 28 of 28 | no |
| Procedure: recovery, post-op care | 12 of 28 | no |

## Done so far
- **2026-12-18, deleted from the space (unused):** `accordian_list`, `highlight`, `schedule_consultation`, `list`, `info_card`, `banner`, `life_impact`, `services_grid`. Definitions are archived in `docs/storyblok-schema-archive/`.
- **Removed from the code:** `Section`, `Section1Col`, `Section2ColAsym`, `InfoCard`, `Banner`, `ServicesGrid`.
- **`location` and `physician`** moved to NestableBlocks. **`ruffle_player`** moved to depreciated (2026-12-18, after the Flash replacement).
- **2026-12-19:** the schema is now in version control (`storyblok/schema/`, `npm run schema:pull` / `schema:check`). The dead `accordion_group` spacing lookup was removed.

## Inventory: blocks in use (uses, drafts included, 2026-12-19)
- **Content types:** condition 36, procedure 28, page 23.
- **Global:** seo 86, footer_link 10, sub_menu_item 8, header_item 5, footer_location 3, header 1, footer 1, social_icon 2.
- **Layout:** grid 30, section_wrapper 27, layout_2_columns 13, sub_section 9.
- **Elements and cards:**
  - list_item 167, richtext 149, faq_item 126, basic_card 116
  - button 45, heading 38, subheading 30, accordion_card 23, icon_text 21, hero_banner 18, link 14, section_card 13, media_block 12, heading_section 11, thumbnail_card 10
  - card_treatment 8, accordion_item 7, media_card 6, card_publication 5, audio_card 4, card_presentation 4, featured_doctor_card 4, map 4, table_section 4, icon 3, link_card 3, stat 3, accordion_group 2, simple_doctor_card 2
  - 1 use each: card_featured_image, cta_banner, feature_banner, featured_card, hero, logo_list, mega_cta_banner, conditions_page, procedures_page, appointment_page (draft only)
