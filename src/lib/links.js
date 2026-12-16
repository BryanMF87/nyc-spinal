// URL for a Storyblok story link (link.cached_url). The home story lives at "/"
// (there is no /home/ page in the static export), and pages use trailing
// slashes (next.config trailingSlash), so links match the built URLs exactly.
export function storyHref(cachedUrl) {
  const slug = (cachedUrl || "").replace(/^\/+|\/+$/g, "");
  if (!slug || slug === "home") return "/";
  return `/${slug}/`;
}
