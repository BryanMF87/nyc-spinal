"use client";
import "@/lib/storyblok-components";
import { StoryblokComponent } from "@storyblok/react";

// Header + footer from the global-settings story around any page content.
export default function SiteShell({ globals, isEditor = false, hideGlobals = false, children }) {
  const body = globals?.content?.body ?? [];
  const header = body.find((blok) => blok.component === "header");
  const footer = body.find((blok) => blok.component === "footer");

  return (
    // "sb-editor" disables link clicks inside the Visual Editor (see globals.css)
    <div className={isEditor ? "sb-editor" : ""}>
      {!hideGlobals && header && <StoryblokComponent blok={header} />}
      <main>{children}</main>
      {!hideGlobals && footer && <StoryblokComponent blok={footer} />}
    </div>
  );
}
