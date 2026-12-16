import { getAllPages } from "@/lib/storyblok-server";
import { SITE_URL } from "@/lib/site";

// Built once at build time, so it also works in the static GoDaddy export.
export const dynamic = "force-static";

export default async function sitemap() {
  const pages = await getAllPages();
  return pages.map(({ slug, publishedAt }) => ({
    url: slug === "home" ? `${SITE_URL}/` : `${SITE_URL}/${slug}/`,
    ...(publishedAt && { lastModified: new Date(publishedAt) }),
  }));
}
