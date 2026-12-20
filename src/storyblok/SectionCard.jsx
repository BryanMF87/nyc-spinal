import { BasicCard } from "./BasicCard";

// Section card (section_card) is a Card with the section-size heading. It's
// merged into Card in the content migration (docs/STORYBLOK_CONTENT_AUDIT.md,
// change 5); until then existing Section cards render through Card.
export default function SectionCard({ blok }) {
  return <BasicCard blok={{ ...blok, heading_size: "section" }} />;
}
