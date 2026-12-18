# Storyblok content model audit and clean-up plan

**Status:** paused (tabled 2026-12-18). Item 2's deletions are done; Items 1 and 3 are planned.

## Decisions (2026-12-18)
- **Item 1, replacing Section (`section_wrapper`):** reuse existing blocks wherever possible.
  - **Promote five existing blocks to sections:** `layout_2_columns` ("Two columns"), `logo_list` ("Logo strip"), `feature_banner` ("Feature banner"), `cta_banner` ("CTA banner"), `featured_card` ("Featured card"). Each gets Section's style fields and renders through a shared `SectionShell`.
  - **Add one new block, `card_grid`**, built from existing parts: headings, items, layout (grid or stack) and footer. It replaces the heading + card grid, stacked text card and accordion-list patterns.
  - **Prefer purpose-built sections** over free-form layout for editors. Follow atomic design: neither mega-blocks nor single-use blocks.
  - **Step-by-step execution:**
    1. Code with no visible change (identical HTML checked).
    2. Storyblok setup by script, with a dry run.
    3. Content migrated as drafts, with a screenshot comparison of all 19 pages at desktop and phone width, reviewed by Bryan before publishing.
    4. Retire Section after confirmation.
- **Item 2, unused components:** done 2026-12-18.
  - **Deleted from the space:** `accordian_list`, `highlight`, `schedule_consultation`, `list`, `info_card`, `banner`, `life_impact`.
  - **Removed from the code:** `Section`, `Section1Col`, `Section2ColAsym`, `InfoCard`, `Banner`, `ServicesGrid` (and the `services_grid.services` relation).
  - **Kept and moved to the child folder:** `location`, `physician`. When the folders are reorganised, `physician` (a content type) moves to Content types.
  - **Backups:** definitions are archived in `docs/storyblok-schema-archive/`, and the space has Storyblok's Trashcan app.
  - **The depreciated folder stays as it is for now.**
- **Item 3, folders:** four folders: **Globals, Sections, Elements, Content types**. Child-only blocks (`faq_item`, `accordion_item`) go in Elements; general fields that accept the Elements folder exclude them with a deny list (to be tested first).
  - **Every block gets a display name and a preview thumbnail.**
- **Hidden condition and procedure fields stay hidden for now** (see finding 2b).
- **`appointment_page` and its unpublished draft are kept for now.** **Data:** taken 2026-12-17 from the working space (296154492299094): 87 components in 5 folders, 87 stories (drafts included), and the component map in `src/lib/storyblok-components.js`.

Goal: editors find a purpose-built block for each job, the block library holds only blocks that are in use, and folders scope what can go where. Each phase changes content only through scripts with a dry run and verification (as in the asset migration): visible output must stay identical.

## Findings

### 1. The general Section block (`section_wrapper`) carries most pages
- **27 instances on 19 pages, forming 18 different combinations.** It holds layout, cards, headings, CTAs and maps. Its fields are visual settings only: background colour or image (with opacity), text alignment, width, vertical spacing and gap.
- **Editors build each section by hand from generic parts,** for example Section → Two columns → Section card + Map + Basic card. Nothing in the library says what kind of section they're making.

The 27 instances fall into a handful of recurring purposes:

| Purpose | Today | Instances | Pages |
|---|---|---|---|
| **Two columns** | Section → Two columns (left and right column bloks) | 9 (+2 inside mixed sections) | doctors, Got Your Back, Insurance & Forms, Minimally Invasive, Before Your Visit, Contact, About, Home |
| **Document text** (stacked text cards) | Section → 1–13 Basic cards | 6 | Legal Disclaimer, No Surprises Act, Privacy Policy, Notice of Privacy Practices, Section 1557, Accessibility Statement |
| **Heading + card grid** | Section → Heading or Heading section (+ rich text) → Grid of one card type | 7 | Home ×3 (doctors, treatments, media), Common Diagnoses ×2, Our Doctors, About (locations) |
| **Accordion list** | Section → Heading + Rich text → Grid of Accordion cards | 2 | Common Diagnoses |
| **Logo strip** | Section (background image) → Heading section + Logo list | 1 | Home |
| **Mixed** (several purposes in one section) | e.g. Two columns + card grid + featured card + Two columns + CTA banner | 2 | Disc Replacement (Shah), Spine 101 |

`cta_banner`, `feature_banner`, `featured_card` and `logo_list` are already purpose-built, but today they only appear *inside* a Section.

### 2. Usage
- **In use (55 of 87):** see the inventory below.
- **Unused, no React component (27):**
  - 20 in the "depreciated" folder: old page templates and blocks (`about_page` … `youtube`); `card`, `column` and `columns` from that folder are counted in the next item
  - plus `highlight`, `life_impact`, `list`, `location`, `physician`, `schedule_consultation` (no folder) and `accordian_list`
- **Unused, but still mapped to code (5):** `info_card`, `banner`, `card`, `column`, `columns`.
- **Mapped in code with no Storyblok component at all (5):** `section`, `section_1_col`, `section_2_col_uneven`, `services_grid`, `header_item_mobile`. Most of this is dead code.
- **Misfiled:** `faq_item` sits in "depreciated" but is used 126 times (the FAQs on 28 procedure pages).
- **Correction to the first draft:** the condition FAQs aren't orphaned. `condition` has a `faqs` field, but the template doesn't render it. See 2b.

### 2b. Content entered but never shown (templates ignore these fields)
| Field | Filled in | Rendered |
|---|---|---|
| Condition: treatment, post care, non-surgical options | 28 of 36 | no |
| Condition: FAQs (rich text with embedded faq_item) | 25 of 36 | no |
| Condition: description, image | 8 of 36 | no |
| Procedure: non-surgical options | 28 of 28 | no |
| Procedure: recovery, post-op care | 12 of 28 | no |

This predates the Next.js migration. Bryan's decision: keep hidden for now.
- **`appointment_page`:** used only by the unpublished "appointment" draft, whose form is broken (see TODO.md).
- **Page body rules are bypassed:** `page.body` only allows `hero`, `hero_banner`, `section_wrapper` and `mega_cta_banner`, but stories also contain `header`/`footer` (the global-settings story uses the `page` type) and `conditions_page`/`procedures_page`/`appointment_page`.

### 3. Folders and scoping
- **5 folders today:** depreciated, GlobalBlocks, LayoutBlocks, NestableBlocks (46 blocks, mixed purposes) and PageTemplateBlocks.
- **10 components have no folder.**
- **Scoping is partly set up:** Section and Two-columns allow 2 folders, and Grid allows 1, but NestableBlocks mixes sections, cards and small elements, so a folder can't express "only cards here".

## Plan

### Phase 1: purpose-built sections that replace Section with an identical look
**Shared rendering.** A `SectionShell` React component holds exactly what `SectionWrapper` renders today (background, image overlay, width, spacing, gap, text alignment, and the heading-level rules). Every new section block renders through it, so the look matches by construction.

**Shared settings.** Each new section block gets the same 7 style fields as Section, with the same option values. Storyblok can't share fields between components, so they're defined once and copied in by script.

**Proposed section blocks.** Names are working titles; editors will see friendlier display names.

| New block | Replaces | Content fields |
|---|---|---|
| `two_column_section` | Section → Two columns | left column, right column (the same blocks allowed as today) |
| `document_section` | Section → stacked Basic cards | cards (Basic card only) |
| `card_grid_section` | Section → heading + intro + Grid of cards | heading section, intro rich text, cards (card types only), columns, optional closing block (media block or rich text) |
| `accordion_section` | Section → heading + rich text + Grid of Accordion cards | heading, intro, accordion cards |
| `logo_section` | Section → Heading section + Logo list | heading section, logo list |
| Existing `cta_banner`, `feature_banner`, `featured_card` | allowed directly in the page body | gain the section style fields |

**Migration.** A script turns each Section instance into its replacement, moving the same child blocks and copying the style values unchanged:
- **Dry run first,** with the same publish rules as before (pages with pending edits get draft-only updates).
- **The two mixed sections** become a sequence of sections. That changes spacing slightly where one section's internal gap becomes the gap between two sections; the dry run measures this and the spacing values are tuned to match.
- **Verification:**
  - page text unchanged
  - **screenshot comparison** of every affected page, desktop and phone, before and after
  - accessibility scan and heading checks pass

**Retire Section** once no story uses it: remove it from the page body allow-list first, then delete it from the library.

### Phase 2: clean up unused components
- **Delete** the 32 unused components and their dead React code. Storyblok can't undo deleting a component, so the schema JSON for each one is exported to `docs/storyblok-schema-archive/` first.
- **Delete the dead code mappings** (`section`, `section_1_col`, `section_2_col_uneven`, `header_item_mobile`, `services_grid`) unless one is revived.
- **Clear the orphaned `faq_item` content** from the 11 condition pages, the same way as the hero H1s.
- **Decide on `appointment_page`:** delete it with its unpublished draft, or keep it for a future booking feature.
- **Optional:** give global settings their own content type (`global_settings`), so `page.body` can stay strict.

### Phase 3: folders that scope what editors can add
**Folders** (display names in brackets):

| Folder | Contains | Allowed in |
|---|---|---|
| Content types | `page`, `condition`, `procedure`, (`global_settings`) | creating stories |
| **Sections** | `hero`, `hero_banner`, the Phase 1 section blocks, `cta_banner`, `feature_banner`, `featured_card`, `mega_cta_banner` | **page body only** |
| Elements | `heading`, `subheading`, `heading_section`, `richtext`, `button`, `link`, `icon`, `icon_text`, `list_item`, `media_block`, `map`, `table_section`, `audio_card`, `stat`, `grid` | section fields, columns |
| Cards | `basic_card`, `section_card`, `thumbnail_card`, `media_card`, `card_treatment`, `card_publication`, `card_presentation`, `featured_doctor_card`, `simple_doctor_card`, `link_card`, `card_featured_image`, `accordion_card` | card fields in sections and grids |
| Template parts | `faq_item`, `accordion_item`, `sub_section`, `accordion_group` | only their parent's field |
| Global | `seo`, `header`, `footer`, `header_item`, `sub_menu_item`, `footer_link`, `footer_location`, `social_icon` | global settings, the SEO field |

**Scoping:** every blocks field restricts by folder (Storyblok's folder allow-list) or by named components, so the "Add block" menu only offers what fits. Each blocks field gets an allow-list; none stays open (today `sub_section.body` accepts anything).

**Verification:** a script lists every blocks field and its allow-list, and confirms that no existing content would break under the new rules: each nested block must be allowed where it sits.

## Questions to settle before Phase 1
1. **Section = `section_wrapper`?** This plan assumes "the Section component" means `section_wrapper` (shown as Section, in Layout blocks).
2. **Free-form layout for editors?** Should editors still have `grid` and two columns for one-off layouts inside sections, or only purpose-built sections? Purpose-built only is clearer but less flexible.
3. **Mixed sections:** OK to split Disc Replacement and Spine 101 into several sections, with spacing tuned to match?
4. **`appointment_page`** and its unpublished draft: delete, or keep for a future booking feature?
5. **Display names:** editor-facing names for the new blocks (for example "Two columns", "Text document", "Card grid", "FAQ / accordion list", "Logo strip").

## Inventory: components in use (uses / pages, draft content included)
Content types: condition 36/36, procedure 28/28, page 23/23.
Global: seo 86/86, footer_link 10, sub_menu_item 8, header_item 5, footer_location 3, header 1, footer 1.
Layout: grid 30/13, section_wrapper 27/19, layout_2_columns 13/11, sub_section 9/2.
Elements and cards:
- 100+ uses: list_item 167/39, richtext 149/19, basic_card 116/17, faq_item 126/39
- 10–99: button 45/13, heading 38/19, subheading 30/19, accordion_card 23/1, icon_text 21/4, hero_banner 18/18, link 17/7, section_card 13/5, heading_section 11/4, thumbnail_card 10/3
- 2–9: ruffle_player 9/1, card_treatment 8/1, accordion_item 7/2, media_card 6/2, card_publication 5/1, audio_card 4/1, card_presentation 4/1, featured_doctor_card 4/2, map 4/2, table_section 4/1, icon 3/3, link_card 3/1, media_block 3/2, stat 3/1, accordion_group 2/2, simple_doctor_card 2/2, social_icon 2/1
- 1 use: card_featured_image, cta_banner, feature_banner, featured_card, hero, logo_list, mega_cta_banner, conditions_page, procedures_page, appointment_page (draft only)
