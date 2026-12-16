import { storyblokEditable, StoryblokComponent } from "@storyblok/react"
import { sbImage } from "@/lib/sb-image";
import { useHeadingTag } from "@/lib/heading-level";

export default function FeaturedCard ({blok}) {
  const H = useHeadingTag("item"); // level follows the page structure
    return (
        <div 
            {...storyblokEditable(blok)}
            className="bg-gradient p-8 rounded-2xl theme-dark"
        >
            <div className="grid md:grid-cols-3 gap-8 items-center">
                <div className="md:col-span-1">
                    <div className="rounded-full overflow-hidden border-4 border-white/20 mx-auto max-w-xs">
                        <img 
                            {...sbImage(blok.image?.filename, { sizes: "320px", widths: [320, 640] })}
                            loading="lazy"
                            alt={blok.image?.alt || ""} 
                            className="w-full h-auto" 
                        />
                    </div>
                </div>
                <div className="md:col-span-2 space-y-6">
                    <H className="text-2xl md:text-3xl font-bold">{blok.heading}</H>
                    <p className="text-lg">{blok.description}</p>
                    {blok.button?.map((blok) => (
                        <StoryblokComponent blok={blok} key={blok._uid} />
                    ))}
                </div>
            </div>
        </div>
    )
}