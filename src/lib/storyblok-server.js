// Server-only Storyblok access. Tokens are read here and never reach the browser.
import "server-only";
import crypto from "crypto";
import { cache } from "react";
import { apiPlugin } from "@storyblok/js"; // same version @storyblok/react 5.4.4 uses

// 'component.field' pairs whose story references Storyblok should resolve
export const RELATIONS = [
  "conditions_page.conditions",
  "procedures_page.procedures",
];

const SPACE_ID = "296154492299094";
export const isExport = process.env.BUILD_MODE === "export";

// Server-only: no NEXT_PUBLIC_ prefix, so Next.js never inlines these into browser code.
const publicToken = process.env.STORYBLOK_PUBLIC_TOKEN;
const previewToken = process.env.STORYBLOK_PREVIEW_TOKEN; // Vercel `preview` branch + local only

// The SDK's apiPlugin returns an independent client per call, so we can hold
// one client per token. No in-memory cache: drafts must always be fresh.
const clients = {};
function client(token) {
  if (!token) throw new Error("Missing Storyblok access token.");
  clients[token] ??= apiPlugin({
    apiOptions: { accessToken: token, region: "eu", cache: { type: "none" } },
  }).storyblokApi;
  return clients[token];
}

/**
 * True only for a genuine Visual Editor request. Storyblok signs the preview URL with
 * sha1(space_id:preview_token:timestamp); we recompute it with the preview token, which
 * only the server knows. Never true in export builds.
 */
export function isValidEditorRequest(searchParams = {}) {
  if (isExport || !previewToken) return false;
  const spaceId = searchParams["_storyblok_tk[space_id]"];
  const timestamp = searchParams["_storyblok_tk[timestamp]"];
  const token = searchParams["_storyblok_tk[token]"];
  if (!spaceId || !timestamp || !token || String(spaceId) !== SPACE_ID) return false;

  // Storyblok's servers set the timestamp; allow their clock to be a little ahead
  // of ours (rejecting "future" timestamps made editor mode fail on a few seconds'
  // skew). The signature below is what proves the request came from the editor.
  const ageSeconds = Math.floor(Date.now() / 1000) - Number(timestamp);
  if (!(ageSeconds >= -300 && ageSeconds < 3600)) return false;

  const expected = crypto
    .createHash("sha1")
    .update(`${spaceId}:${previewToken}:${timestamp}`)
    .digest("hex");
  return (
    expected.length === String(token).length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(token)))
  );
}

// Static-export builds add one cache version per build to published requests.
// Without it the request URL never changes, so Next.js can answer it from its
// data cache (.next/cache) and a build ships content from an earlier build.
// Storyblok redirects a newer-than-current cv to the latest published version.
// Server mode doesn't use it: a long-running server would keep one cv forever.
const EXPORT_CV = isExport ? Date.now() : undefined;

/** Returns the story, or null when Storyblok answers 404. Other errors are thrown. */
export const getStory = cache(async (slug, draft = false) => {
  const api = client(draft ? previewToken : publicToken);
  try {
    const { data } = await api.get(`cdn/stories/${slug}`, {
      version: draft ? "draft" : "published",
      resolve_relations: RELATIONS.join(","),
      ...(draft ? { cv: Date.now() } : EXPORT_CV && { cv: EXPORT_CV }),
    });
    return data.story;
  } catch (error) {
    if (error?.status === 404) return null;
    throw error;
  }
});

/** Every story of one content type (e.g. all conditions), draft or published. For the Story list block. */
export const getStoriesByType = cache(async (contentType, draft = false) => {
  return client(draft ? previewToken : publicToken).getAll("cdn/stories", {
    content_type: contentType,
    version: draft ? "draft" : "published",
    ...(draft ? { cv: Date.now() } : EXPORT_CV && { cv: EXPORT_CV }),
  });
});

/** Every published page slug, for generateStaticParams. */
// Every published page: { slug, publishedAt }. Used for static params and the sitemap.
export const getAllPages = cache(async () => {
  const links = await client(publicToken).getAll("cdn/links", {
    version: "published",
    include_dates: 1,
    ...(EXPORT_CV && { cv: EXPORT_CV }),
  });
  return links
    .filter((link) => !link.is_folder && link.slug !== "global-settings")
    .map((link) => ({ slug: link.slug, publishedAt: link.published_at || null }));
});

export async function getAllPageSlugs() {
  return (await getAllPages()).map((page) => page.slug);
}
