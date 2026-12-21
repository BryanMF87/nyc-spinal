import { StoryblokComponent, storyblokEditable } from "@storyblok/react";
import Heading from "./Heading";
import { ContentBelow, useHeadingLevel } from "@/lib/heading-level";

export default function AccordionContent({ blok }) {

  const {
    heading,
    body,
  } = blok;
  const level = useHeadingLevel().title;


  return (
    <div
        {...storyblokEditable(blok)}
        className={`w-full text-left`}
    >
        {heading && (<Heading title={heading} variant="section" kind="title" />)}

        {/* Body block: one level below the heading (or at the same level without one) */}
        <div className="mt-6 flex flex-col gap-6">
          <ContentBelow level={heading ? level : level - 1} bloks={body}>
            {body?.map((nestedBlok) => (
              <StoryblokComponent blok={nestedBlok} key={nestedBlok._uid} />
            ))}
          </ContentBelow>
        </div>
    </div>
  );
}
