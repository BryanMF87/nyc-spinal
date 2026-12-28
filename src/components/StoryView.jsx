"use client";
import "@/lib/storyblok-components";
import { StoryblokComponent, useStoryblokState } from "@storyblok/react";
import SiteShell from "./SiteShell";
import { StoryListsContext } from "@/lib/story-lists-context";

// No story references are resolved: the only fields that used them (the old
// listing blocks) were replaced by Story list, which gets its stories from the
// server (src/lib/story-list-data.js). A new reference field would need
// resolve_relations in getStory and resolveRelations here, with the same list.
export default function StoryView({ story: initialStory, globals, isEditor, storyLists = {} }) {
  // The SDK's documented live-editing hook: outside the Visual Editor it simply
  // returns the story; inside it, it applies the editor's unsaved changes live.
  const story = useStoryblokState(initialStory);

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
