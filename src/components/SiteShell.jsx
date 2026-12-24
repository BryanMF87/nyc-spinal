"use client";
import "@/lib/storyblok-components";
import { StoryblokComponent } from "@storyblok/react";
import { EditorContext } from "@/storyblok/BlokErrorBoundary";

// Header + footer from the global-settings story around any page content.
// The story is a Global settings content type (`header` and `footer` fields); the
// fallback reads the older shape, a Page whose body holds both, until it's converted.
export default function SiteShell({ globals, isEditor = false, hideGlobals = false, children }) {
  const content = globals?.content ?? {};
  const body = content.body ?? [];
  const header = content.header?.[0] ?? body.find((blok) => blok.component === "header");
  const footer = content.footer?.[0] ?? body.find((blok) => blok.component === "footer");

  return (
    <EditorContext.Provider value={isEditor}>
      {/* "sb-editor" disables link clicks inside the Visual Editor (see globals.css) */}
      <div className={isEditor ? "sb-editor" : ""}>
        {/* Hidden until focused with Tab: lets keyboard users jump past the menu. */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-[#003666] focus:shadow-lg"
        >
          Skip to main content
        </a>
        {!hideGlobals && header && <StoryblokComponent blok={header} />}
        {/* tabIndex -1: the skip link can move focus here; no outline on the whole region. */}
        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        {!hideGlobals && footer && <StoryblokComponent blok={footer} />}
      </div>
    </EditorContext.Provider>
  );}
