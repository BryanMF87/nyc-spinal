import { storyblokEditable } from "@storyblok/react";

import { sbImage } from "@/lib/sb-image";
const ThumbnailCard = ({ blok }) => {
  if (blok.card_background) {
    return (
      <div
        {...storyblokEditable(blok)}
        key={blok._uid}
        className="bg-white rounded-2xl shadow-lg overflow-hidden"
      >
        <img
          {...sbImage(blok.image.filename, { sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" })}
          loading="lazy"
          alt={blok.image.alt || ""}
          className="w-full h-auto object-contain p-2 md:p-4 rounded-[40px]"
        />

        {blok.title && (
          <div className="p-4 text-center bg-gray-50">
            <p className="text-sm font-semibold text-gray-700">
              {blok.title}
            </p>
          </div>
        )}
      </div>
    );
  }

  // default / simple thumbnail
  return (
    <div
      {...storyblokEditable(blok)}
      key={blok._uid}
      className="flex flex-col items-center"
    >
      <div className="w-full aspect-square rounded-lg bg-gray-100 overflow-hidden">
        <img
          {...sbImage(blok.image.filename, { sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" })}
          loading="lazy"
          alt={blok.image.alt || ""}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
        />
      </div>

      {blok.title && (
        <p className="mt-2 text-sm text-gray-600 text-center">
          {blok.title}
        </p>
      )}
    </div>
  );
};

export default ThumbnailCard;
