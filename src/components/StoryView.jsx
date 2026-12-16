"use client";
import "@/lib/storyblok-components";
import { StoryblokComponent, useStoryblokState } from "@storyblok/react";
import SiteShell from "./SiteShell";

// Must match RELATIONS in src/lib/storyblok-server.js (that file is server-only).
const RELATIONS = [
  "services_grid.services",
  "conditions_page.conditions",
  "procedures_page.procedures",
];

export default function StoryView({ story: initialStory, globals, isEditor }) {
  // The SDK's documented live-editing hook: outside the Visual Editor it simply
  // returns the story; inside it, it applies the editor's unsaved changes live.
  const story = useStoryblokState(initialStory, { resolveRelations: RELATIONS });

  return (
    <SiteShell
      globals={globals}
      isEditor={isEditor}
      hideGlobals={story.full_slug === "global-settings"}
    >
      <StoryblokComponent blok={story.content} story={story} />
    </SiteShell>
  );
}
