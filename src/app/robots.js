import { ALLOW_INDEXING, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Crawling is allowed only in the GoDaddy production build (ALLOW_INDEXING=true).
// Vercel preview and stand-in builds tell every crawler to stay out.
export default function robots() {
  if (!ALLOW_INDEXING) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
