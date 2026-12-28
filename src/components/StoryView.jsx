"use client";
import "@/lib/storyblok-components";
import { StoryblokComponent, useStoryblokState } from "@storyblok/react";
import SiteShell from "./SiteShell";
import { StoryListsContext } from "@/lib/story-lists-context";

// Must match RELATIONS in src/lib/storyblok-server.js (that file is server-only).
const RELATIONS = [
  "conditions_page.conditions",
  "procedures_page.procedures",
];

export default function StoryView({ story: initialStory, globals, isEditor, storyLists = {} }) {
  // The SDK's documented live-editing hook: outside the Visual Editor it simply
  // returns the story; inside it, it applies the editor's unsaved changes live.
  const story = useStoryblokState(initialStory, { resolveRelations: RELATIONS });

  return (
    <StoryListsContext.Provider value={storyLists}>
      <SiteShell
        globals={globals}
        isEditor={isEditor}
        hideGlobals={story.full_slug === "global-settings"}
      >
        <StoryblokComponent blok={story.content} story={story} />
      </SiteShell>
    </StoryListsContext.Provider>
  );
}
