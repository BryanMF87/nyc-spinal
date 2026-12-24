import { StoryblokComponent, storyblokEditable } from "@storyblok/react";
import Heading from "./Heading";
import { sbImage } from "@/lib/sb-image";

export default function SimpleDoctorCard({ blok }) {
  return (
    <div {...storyblokEditable(blok)} className="bg-white rounded-2xl shadow-lg overflow-hidden">
      
      {/* Doctor Image */}
      {blok.image?.filename && (
        <img
          {...sbImage(blok.image.filename, { sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" })}
          loading="lazy"
          alt={blok.image.alt || blok.title || "Doctor image"}
          className="w-full h-92 object-cover object-top"
        />
      )}

      {/* Doctor Info */}
      <div className="p-6 text-left">
        <Heading title={blok.name} variant="card" kind="item" />
        <p className="mt-2">{blok.title}</p>
      </div>

      {/* Social Icons */}
      {blok.socials?.length > 0 && (
        <div className="flex gap-3 px-6 pb-6">
          {blok.socials.map((socialBlok) => (
            <StoryblokComponent
              blok={socialBlok}
              key={socialBlok._uid}
            />
          ))}
        </div>
      )}
    </div>
  );
}
