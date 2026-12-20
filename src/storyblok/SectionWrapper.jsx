import { StoryblokComponent } from "@storyblok/react";
import SectionShell from "./SectionShell";

// Section (section_wrapper): the general-purpose section. Being replaced by
// purpose-built sections (see docs/STORYBLOK_CONTENT_AUDIT.md).
export default function SectionWrapper({ blok }) {
  return (
    <SectionShell blok={blok} bloks={blok.body}>
      {blok.body?.map((nestedBlok) => (
        <StoryblokComponent blok={nestedBlok} key={nestedBlok._uid} />
      ))}
    </SectionShell>
  );
}
