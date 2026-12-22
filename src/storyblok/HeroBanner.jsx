import { storyblokEditable, StoryblokComponent } from '@storyblok/react';
import { sbImage } from "@/lib/sb-image";
import { PageTitleContext, HeroBannerContext } from "./Heading";
import { firstHeadingUid } from "@/lib/heading-level";

export default function HeroBanner({ blok }) {

  const opacityClass = `opacity-${blok.opacity}`;

  return (
    <div {...storyblokEditable(blok)} className="relative">
        <div className="relative bg-gradient">
          <img
            {...sbImage(blok.image.filename)}
            alt={blok.image.alt || ''}
            className={`absolute w-full h-full object-cover ${opacityClass}`}
          />

          {/* Content */}
          <div className="relative max-w-6xl mx-auto py-24 px-6 flex items-center">
            <div className="max-w-3xl flex flex-col gap-4">
                <HeroBannerContext.Provider value={true}>
                <PageTitleContext.Provider value={firstHeadingUid(blok.body)}>
                  {blok.body?.map((nestedBlok) => (
                    <StoryblokComponent blok={nestedBlok} key={nestedBlok._uid} />
                  ))}
                </PageTitleContext.Provider>
                </HeroBannerContext.Provider>
            </div>
          </div>
        </div>
    </div>
  );
}
