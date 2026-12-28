// The Story list cards for the current page (from src/lib/story-list-data.js),
// passed down from the server. Kept outside the story content on purpose: the
// Visual Editor replaces the content on every live edit, and this stays put.
import { createContext, useContext } from "react";

export const StoryListsContext = createContext({});

/** Cards for one content type ("condition", "procedure"), or undefined. */
export function useStoryList(type) {
  return useContext(StoryListsContext)[type];
}
