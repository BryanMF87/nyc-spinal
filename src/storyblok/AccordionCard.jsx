import { useId, useState } from "react";
import { storyblokEditable, StoryblokComponent } from "@storyblok/react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { ContentBelow, useHeadingLevel, useHeadingTag } from "@/lib/heading-level";

export default function AccordionCard({ blok }) {
  const H = useHeadingTag("item"); // level follows the page structure
  const level = useHeadingLevel().item;

  const [isOpen, setIsOpen] = useState(false);
  const id = useId();
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;

  const {
    title,
    body,
  } = blok;

  const toggle = () => setIsOpen(!isOpen);

  return (
    <div
      {...storyblokEditable(blok)}
      className={`w-full bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300`}
    >
      {/* Header: the heading wraps the button (WAI-ARIA accordion pattern), so
          screen readers get both the heading and the open/closed state. */}
      <H className="mb-0">
        <button
          id={buttonId}
          onClick={toggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="w-full px-6 py-4 flex justify-between items-center text-left hover:bg-sky-50 transition-colors duration-200"
        >
          <span className="text-xl font-semibold text-[#003666]">{title}</span>
          {isOpen ? (
            <ChevronUp aria-hidden="true" className="w-6 h-6 shrink-0 text-[#0062B1]" />
          ) : (
            <ChevronDown aria-hidden="true" className="w-6 h-6 shrink-0 text-[#0062B1]" />
          )}
        </button>
      </H>

      {/* Expanded Content */}
      {isOpen && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          className={`px-6 py-4 bg-sky-100 flex flex-col gap-4`}
        >
            <ContentBelow level={level} bloks={body}>
              {body?.map((nestedBlok) => (
                  <StoryblokComponent blok={nestedBlok} key={nestedBlok._uid} />
              ))}
            </ContentBelow>
        </div>
      )}
    </div>
)}