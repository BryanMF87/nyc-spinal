import SiteShell from "@/components/SiteShell";
import NotFound from "@/components/NotFound";
import { getStory } from "@/lib/storyblok-server";

export const metadata = {
  title: "Page not found | New York Center for Spinal Disorders",
  robots: { index: false, follow: false },
};

export default async function NotFoundPage() {
  // Header/footer if Storyblok is reachable; the 404 content renders either way.
  const globals = await getStory("global-settings").catch(() => null);
  return (
    <SiteShell globals={globals}>
      <NotFound />
    </SiteShell>
  );
}
