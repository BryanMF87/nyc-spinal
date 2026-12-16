import { createContext, useContext } from "react";
import { storyblokEditable } from "@storyblok/react";
import { useHeadingTag } from "@/lib/heading-level";

/* Semantic level is controlled by the parent component */

// Set to true by the top-of-page hero bloks (Hero, HeroBanner). A hero-style
// heading inside them is the page title, so it renders as the page's <h1>.
export const PageTitleContext = createContext(false);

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

  const inPageTitle = useContext(PageTitleContext);
  const isTitleVariant = resolvedVariant === "page-hero" || resolvedVariant === "section-hero";
  const structuralTag = useHeadingTag(kind);
  // Page title in the hero -> h1; otherwise the level follows the page structure.
  const Tag = as || (inPageTitle && isTitleVariant ? "h1" : structuralTag);

  const variants = {
    "page-hero": "text-4xl font-bold leading-[135%] md:text-6xl md:leading-[125%]",
    "section-hero": "text-3xl font-bold leading-[135%] md:text-5xl md:leading-[125%]",
    "section": "text-2xl font-bold leading-[135%] md:text-3xl md:leading-[125%]",
    "card": "text-xl font-bold leading-[135%]",
    "label": "text-base font-semibold leading-[135%] md:text-lg md:leading-[125%]",
  };

  return (
    <Tag
      {...(blok ? storyblokEditable(blok) : {})}
      className={`${variants[resolvedVariant]} ${resolvedColor}`}
    >
      {resolvedTitle}
    </Tag>
  );
}