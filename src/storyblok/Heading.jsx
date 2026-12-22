import { createContext, useContext } from "react";
import { storyblokEditable } from "@storyblok/react";
import { useHeadingTag } from "@/lib/heading-level";

/* Semantic level is controlled by the parent component */

// Set by the top-of-page hero bloks (Hero, HeroBanner) to the _uid of their
// first Heading blok. That heading is the page title and renders as the page's
// <h1>, whatever its variant: variants only change how a heading looks.
export const PageTitleContext = createContext(null);

// True inside a Hero banner. Its titles and subtitles are one step larger on
// phones; the same variants elsewhere keep their sizes. Tablet and up unchanged.
export const HeroBannerContext = createContext(false);

export default function Heading({
  blok,
  title,
  variant,
  color,
  as,
  kind = "title", // "title" (titles its container) or "item" (card in a list)
}) {

  // Heading component is used in each front-end component
  // This sets component-based typography standards for a component-based system
  // The heading component is added in a Storyblok block field for editor control 
  // or directly imported in the front-end for heading text fields

  const resolvedTitle = blok?.title || title;
  const resolvedVariant = blok?.variant || variant;
  const resolvedColor = blok?.color || color || "inherit";

  const pageTitleUid = useContext(PageTitleContext);
  const inHeroBanner = useContext(HeroBannerContext);
  const structuralTag = useHeadingTag(kind);
  // The hero's first Heading blok -> h1; every other heading follows the page structure.
  const isPageTitle = !!blok && !!pageTitleUid && blok._uid === pageTitleUid;
  const Tag = as || (isPageTitle ? "h1" : structuralTag);

  const variants = {
    "page-hero": "text-4xl font-bold leading-[135%] md:text-6xl md:leading-[125%]",
    "section-hero": "text-3xl font-bold leading-[135%] md:text-5xl md:leading-[125%]",
    "section": "text-2xl font-bold leading-[135%] md:text-3xl md:leading-[125%]",
    "card": "text-xl font-bold leading-[135%]",
    "label": "text-base font-semibold leading-[135%] md:text-lg md:leading-[125%]",
  };
  if (inHeroBanner) variants["section-hero"] = "text-4xl font-bold leading-[135%] md:text-5xl md:leading-[125%]";

  return (
    <Tag
      {...(blok ? storyblokEditable(blok) : {})}
      className={`${variants[resolvedVariant]} ${resolvedColor}`}
    >
      {resolvedTitle}
    </Tag>
  );
}