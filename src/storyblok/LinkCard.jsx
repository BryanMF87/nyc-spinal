import { storyblokEditable } from "@storyblok/react";
import { useHeadingTag } from "@/lib/heading-level";

export default function LinkCard({ blok }) {
  const H = useHeadingTag("item"); // level follows the page structure

  const {
    link,
    heading,
    text,
  } = blok;

  return (
    <a 
      {...storyblokEditable(blok)}
      className="block p-4 bg-white rounded-lg hover:bg-white/40 transition duration-300" 
      href={link.cached_url}
    >
      <H className="font-semibold text-base text-primary mb-1">
        {heading}
      </H>
      <p className="text-sm text-default">
        {text}
      </p>
    </a>
  );
}