import { StoryblokComponent } from "@storyblok/react";
import { sbImage } from "@/lib/sb-image";
import { useHeadingTag } from "@/lib/heading-level";

const FeaturedDoctorCardFull = ({blok}) => {
  const H = useHeadingTag("item"); // level follows the page structure
  
  if (!blok) return null; // safety check

  const { image, name, title, specialty, description, buttons } = blok;


  return (
    <div className="flex flex-col bg-white text-left rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      
      {/* Image */}
      {image?.filename && (
        <div className="h-64 md:h-[390px] overflow-hidden">
          <img
            {...sbImage(image.filename, { sizes: "(min-width: 768px) 50vw, 100vw" })}
            loading="lazy"
            alt={image.alt || name}
            className="w-full h-full object-cover object-[center_30%]"
          />
        </div>
      )}

      {/* Content */}
      <div className="flex flex-col flex-grow justify-between p-6 md:p-8">
        <div>
          <H className="text-2xl md:text-3xl font-bold mb-2">
            {name}
          </H>

          {title && (
            <p className="text-base md:text-lg text-secondary mb-2">
              {title}
            </p>
          )}

          {specialty && (
            <p className="text-sm mb-4">
              {specialty}
            </p>
          )}

          {description && (
            <p className="mb-6">
              {description}
            </p>
          )}
        </div>

        {buttons?.[0] && (
          <div className="flex flex-col sm:flex-row gap-4 sm:justify-between">
            {buttons.map((blok) => (
              <StoryblokComponent blok={blok} key={blok._uid} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FeaturedDoctorCardFull;
