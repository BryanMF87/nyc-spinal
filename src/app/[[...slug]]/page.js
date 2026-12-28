import { notFound } from "next/navigation";
import StoryView from "@/components/StoryView";
import { getStory, getAllPageSlugs, isValidEditorRequest, isExport } from "@/lib/storyblok-server";
import { getStoryLists } from "@/lib/story-list-data";
import { SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION, ALLOW_INDEXING } from "@/lib/site";

const toPath = (slug = []) => (slug.length ? slug.map(decodeURIComponent).join("/") : "home");

// Export builds pre-render every published page. Server mode (preview) also
// pre-renders them, and renders anything else (e.g. a new draft story) on request.
export async function generateStaticParams() {
  const slugs = await getAllPageSlugs();
  return slugs.map((s) => ({ slug: s === "home" ? [] : s.split("/") }));
}

// Draft content only for a verified Visual Editor request, and never in export builds.
// (Export builds must not touch searchParams, or the page could not be static.)
async function isEditorRequest(searchParams) {
  if (isExport) return false;
  return isValidEditorRequest(await searchParams);
}

export default async function Page({ params, searchParams }) {
  const { slug } = await params;
  const draft = await isEditorRequest(searchParams);
  const [story, globals] = await Promise.all([
    getStory(toPath(slug), draft),
    getStory("global-settings", draft),
  ]);
  if (!story) notFound();
  const storyLists = await getStoryLists(story, draft); // {} unless the page has a Story list

  return <StoryView story={story} globals={globals} isEditor={draft} storyLists={storyLists} />;
}

// Replaces SEO.jsx + Helmet: same fields, read from the story's `seo` blok.
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const story = await getStory(toPath(slug));
  if (!story) return {};

  const seo = story.content?.seo?.[0] ?? {};
  const canonical = seo.canonical_url || (story.full_slug === "home" ? `${SITE_URL}/` : `${SITE_URL}/${story.full_slug}/`);
  const title = seo.title || SITE_NAME;
  const description = seo.description || DEFAULT_DESCRIPTION;
  const image = seo.og_image?.filename || seo.twitter_image?.filename || "/images/logo-header.png";
  const noindex = !ALLOW_INDEXING || seo.noindex || story.full_slug === "global-settings";

  return {
    title,
    description,
    ...(seo.keywords && { keywords: seo.keywords }),
    ...(seo.author && { authors: [{ name: seo.author }] }),
    alternates: { canonical },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: canonical,
      title: seo.og_title || title,
      description: seo.og_description || description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.twitter_title || title,
      description: seo.twitter_description || description,
      images: [image],
    },
  };
}
