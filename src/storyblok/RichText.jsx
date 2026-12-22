import { render, NODE_HEADING } from "storyblok-rich-text-react-renderer";
import { storyblokEditable } from "@storyblok/react";
import { useHeadingLevel } from "@/lib/heading-level";

// Highest heading level used in a rich-text document (1 = H1), or null.
const topHeadingLevel = (doc) => {
  let top = null;
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "heading" && node.attrs?.level) top = Math.min(top ?? 6, node.attrs.level);
    (node.content || []).forEach(walk);
  };
  walk(doc);
  return top;
};

const RichText = ({ blok }) => {
  // Rich-text headings follow the page structure: the highest one in this block
  // lands at the current level, the rest keep their spacing below it, and none can
  // become a second <h1>. The class keeps the editor's chosen size (rt-h2 etc.).
  const base = useHeadingLevel().item;
  const top = topHeadingLevel(blok.text);
  const nodeResolvers = {
    [NODE_HEADING]: (children, { level }) => {
      const Tag = `h${Math.min(6, Math.max(2, base + (level - (top ?? level))))}`;
      return <Tag className={`rt-h${level}`}>{children}</Tag>;
    },
  };

  const {
    max_width,
    text_align
  } = blok;

  const widthOptions = {
    none: "max-w-none",
    sm: "max-w-xl",
    md: "max-w-2xl",
    lg: "max-w-4xl",
  };

  const widthClass = widthOptions[max_width] || "max-w-none";

   const alignClass =
    text_align === "text-center"
      ? "text-left md:text-center mx-auto" // left on phones
      : text_align || "text-left";

  return (
    <div {...storyblokEditable(blok)} className={`richtext space-y-4 ${alignClass} ${widthClass}`}>
      {render(blok.text, { nodeResolvers })}
    </div>
  );
};

export default RichText;
