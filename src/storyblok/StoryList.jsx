import { useId, useState } from "react";
import Link from "next/link";
import { Search, ChevronRight } from "lucide-react";
import { storyblokEditable } from "@storyblok/react";
import SectionShell from "./SectionShell";
import { ContentBelow, useHeadingLevel, useHeadingTag } from "@/lib/heading-level";
import { useStoryList } from "@/lib/story-lists-context";

// Story list (story_list): a section listing every story of one content type
// (its "Stories" option: conditions or procedures) as linked cards, A to Z,
// with a search box. Optional Story list groups (story_list_group) split the
// list under headings, e.g. surgical and non-surgical procedures; without
// groups, everything is one list. The cards come from the server
// (src/lib/story-list-data.js), not from the block, so a newly published story
// appears without editing the page. SectionShell draws the Style fields and
// puts the editor marker on the <section>.

export default function StoryList({ blok }) {
  return (
    <SectionShell blok={blok} bloks={[]}>
      <StoryListBody blok={blok} />
    </SectionShell>
  );
}

function StoryListBody({ blok }) {
  const stories = useStoryList(blok.source) ?? [];
  const [query, setQuery] = useState("");
  const inputId = useId();
  const placeholder = blok.search_placeholder || "Search";

  const q = query.trim().toLowerCase();
  const matches = q ? stories.filter((s) => `${s.name} ${s.summary}`.toLowerCase().includes(q)) : stories;
  const groups = (blok.groups?.length ? blok.groups : [null]).map((group) => ({
    group,
    items: group?.filter ? matches.filter((s) => s.group === group.filter) : matches,
  }));
  const shown = new Set(groups.flatMap(({ items }) => items.map((s) => s.uuid))).size;

  return (
    <>
      <div className="relative w-full max-w-2xl mx-auto">
        <label htmlFor={inputId} className="sr-only">{placeholder}</label>
        <Search aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          id={inputId}
          type="search"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-4 rounded-full border-2 border-blue-100 focus:border-blue-500 focus:outline-none text-lg bg-white"
        />
      </div>

      {/* Announces the result count to screen readers while searching. */}
      <p className="sr-only" aria-live="polite">{q ? `${shown} ${shown === 1 ? "result" : "results"}` : ""}</p>
      {q && shown === 0 && <p className="text-center text-gray-600">No matches for “{query.trim()}”.</p>}

      {groups.map(({ group, items }) =>
        items.length > 0 && <StoryGroup key={group?._uid ?? "all"} group={group} items={items} linkText={blok.link_text} />
      )}
    </>
  );
}

// One group: its heading (a section-title level) and its cards one level below.
function StoryGroup({ group, items, linkText }) {
  const H = useHeadingTag("title");
  const level = useHeadingLevel().title;
  const cards = (
    <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((story) => (
        <li key={story.uuid} className="flex">
          <StoryCard story={story} linkText={linkText} />
        </li>
      ))}
    </ul>
  );
  if (!group) return cards;
  return (
    <div {...storyblokEditable(group)} className="space-y-8">
      {group.heading && (
        <H className="text-2xl font-bold text-blue-900 border-b-2 border-blue-100 pb-2">{group.heading}</H>
      )}
      <ContentBelow level={group.heading ? level : level - 1} bloks={[]}>
        {cards}
      </ContentBelow>
    </div>
  );
}

function StoryCard({ story, linkText }) {
  const H = useHeadingTag("item"); // level follows the page structure
  return (
    <Link
      href={story.href}
      className="group w-full bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
    >
      <div className="p-6 space-y-4">
        <H className="text-xl font-semibold text-blue-900 group-hover:text-blue-600 transition-colors duration-300">
          {story.name}
        </H>
        {story.summary && <p className="text-gray-600">{story.summary}</p>}
        {linkText && (
          <span className="flex items-center text-blue-600 font-medium">
            {linkText}
            <ChevronRight aria-hidden="true" className="ml-2 w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-300" />
          </span>
        )}
      </div>
    </Link>
  );
}
