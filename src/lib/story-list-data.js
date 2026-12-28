// Data for the Story list block (story_list): every story of a content type,
// reduced to what a card shows. Fetched on the server when the page is built
// (or requested, in the editor), so a newly published condition or procedure
// appears without anyone editing the listing page.
import "server-only";
import { getStoriesByType } from "./storyblok-server";
import { storyHref } from "./links";

// Plain text of a rich-text field (or a plain string).
const plain = (node) => {
  if (!node) return "";
  if (typeof node === "string") return node.trim();
  if (node.text) return node.text;
  return (node.content ?? []).map(plain).join(node.type === "doc" ? " " : "").trim();
};
// First sentence: a full stop, question or exclamation mark followed by a capital.
const firstSentence = (text) => text.split(/(?<=[.!?])\s+(?=[A-Z])/)[0] ?? "";
const seoDescription = (content) => (content.seo?.[0]?.description ?? "").trim();

// The content types a Story list can show (its "Stories" option), and how each
// story becomes a card: `summary` is the card text, `group` what a Story list
// group's "Only show" filter matches.
const SOURCES = {
  condition: {
    // Short description if an editor wrote one, else the overview's opening
    // definition, else the SEO description.
    summary: (c) => plain(c.description) || firstSentence(plain(c.overview_paragraph)) || seoDescription(c),
  },
  procedure: {
    summary: (c) => (c.hero_description ?? "").trim() || seoDescription(c),
    group: (c) => c.kind_of_treatment ?? "",
  },
};

// Content types used by Story list blocks anywhere in this story's content.
function typesOnPage(content) {
  const types = new Set();
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (x && typeof x === "object") {
      if (x.component === "story_list" && SOURCES[x.source]) types.add(x.source);
      Object.values(x).forEach(walk);
    }
  };
  walk(content);
  return [...types];
}

/**
 * { condition: [card, ...], procedure: [...] } for the Story lists on this page,
 * sorted A to Z. In the editor every type is fetched, so a Story list added or
 * switched there shows its stories straight away.
 */
export async function getStoryLists(story, draft = false) {
  const types = draft ? Object.keys(SOURCES) : typesOnPage(story.content);
  const lists = await Promise.all(
    types.map(async (type) => {
      const stories = await getStoriesByType(type, draft);
      const cards = stories
        .map((s) => ({
          uuid: s.uuid,
          name: s.name,
          href: storyHref(s.full_slug),
          summary: SOURCES[type].summary(s.content),
          group: SOURCES[type].group?.(s.content) ?? "",
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
      return [type, cards];
    })
  );
  return Object.fromEntries(lists);
}
