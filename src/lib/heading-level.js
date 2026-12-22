// Automatic heading levels, so pages never skip a level (h1 -> h3) whatever
// order editors put bloks in. Levels come from the content structure, not
// from fixed tags in each component, and editors never pick a level.
//
// Two levels are tracked at every point of the page:
//   title: section titles: the Heading blok an editor places, and components
//          whose heading uses the "section" style (a Card set to the section
//          heading size, CTA banner, Accordion content), which sit side by side with Heading bloks in layouts
//   item:  headings of things listed in a section (cards, accordion items)
// At the top of a page both are 2 (the page title in the hero is the only h1).
//   <SectionLevel bloks={body}>   a section: if its body has a Heading blok,
//                                 that heading keeps the level and everything
//                                 else in the section moves one level down
//   <ContentBelow level={n} bloks={body}>  content under a heading the component
//                                 drew itself at level n: starts at n + 1
// Visual styles never depend on the tag (Tailwind resets heading sizes), so
// changing a level doesn't change how anything looks.
import { createContext, useContext } from "react";

const HeadingLevelContext = createContext({ title: 2, item: 2 });

const clamp = (n) => Math.min(6, Math.max(2, n));

export function useHeadingLevel() {
  return useContext(HeadingLevelContext);
}

// Tag for a heading of the given kind at this point of the page: "h2"..."h6".
export function useHeadingTag(kind = "title") {
  const levels = useContext(HeadingLevelContext);
  return `h${clamp(kind === "item" ? levels.item : levels.title)}`;
}

const levelsFor = (title, bloks) => ({ title: clamp(title), item: clamp(containsHeading(bloks) ? title + 1 : title) });

// A section (e.g. a Card grid in a page body) in the parent's flow.
export function SectionLevel({ bloks, children }) {
  const parent = useContext(HeadingLevelContext);
  return <HeadingLevelContext.Provider value={levelsFor(parent.item, bloks)}>{children}</HeadingLevelContext.Provider>;
}

// Content under a heading the component rendered itself at `level`.
export function ContentBelow({ level, bloks, children }) {
  return <HeadingLevelContext.Provider value={levelsFor(level + 1, bloks)}>{children}</HeadingLevelContext.Provider>;
}

// _uid of the first Heading blok in a list of bloks (depth-first, in page
// order), or null. The hero uses it to pick its page title.
export function firstHeadingUid(bloks) {
  let found = null;
  const walk = (x) => {
    if (found) return;
    if (Array.isArray(x)) return x.forEach(walk);
    if (x && typeof x === "object") {
      if (x.component === "heading") { found = x._uid; return; }
      Object.values(x).forEach(walk);
    }
  };
  walk(bloks ?? []);
  return found;
}

// True if a list of bloks contains a Heading blok anywhere (e.g. directly, or
// inside a heading_group or a column layout).
export function containsHeading(bloks) {
  const walk = (x) => {
    if (Array.isArray(x)) return x.some(walk);
    if (x && typeof x === "object") {
      if (x.component === "heading") return true;
      return Object.values(x).some(walk);
    }
    return false;
  };
  return walk(bloks ?? []);
}
