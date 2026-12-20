import { StoryblokComponent } from "@storyblok/react";
import SectionShell from "./SectionShell";

// Card grid (card_grid): a section with an optional header (Heading group),
// cards laid out as a grid or a stack, and optional closing content. Its look
// comes from its items; its own options are only layout, columns and gap.
// SectionShell puts the Visual Editor marker on the <section>.

// Static class names, so Tailwind always generates them.
const cols = {
  mobile: { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4" },
  tablet: { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" },
  desktop: { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" },
};
const gaps = ["gap-0", "gap-2", "gap-4", "gap-6", "gap-8", "gap-12"];

const draw = (bloks) => bloks?.map((b) => <StoryblokComponent blok={b} key={b._uid} />);

export default function CardGrid({ blok }) {
  const { header = [], items = [], closing = [], layout, columns_mobile, columns_tablet, columns_desktop, item_gap } = blok;

  // "stack": cards sit one below the other, spaced by the section's own gap
  // (how the policy pages are laid out today). "grid": a responsive grid.
  const cards = layout === "stack"
    ? draw(items)
    : (
      <div className={`w-full grid items-stretch ${cols.mobile[columns_mobile] || "grid-cols-1"} ${cols.tablet[columns_tablet] || ""} ${cols.desktop[columns_desktop] || ""} ${gaps.includes(item_gap) ? item_gap : "gap-6"}`}>
        {draw(items)}
      </div>
    );

  return (
    <SectionShell blok={blok} bloks={[...header, ...items, ...closing]}>
      {draw(header)}
      {cards}
      {draw(closing)}
    </SectionShell>
  );
}
