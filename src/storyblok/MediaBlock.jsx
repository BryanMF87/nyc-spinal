import { storyblokEditable } from "@storyblok/react";
import { sbImage } from "@/lib/sb-image";

const MediaBlock = ({ blok }) => {
  const { image, video, height, rounded, caption } = blok;

  // Default height if none selected
  const heightClassMap = {
    default: "",
    sm: "h-48",
    md: "h-64",
    lg: "h-80",
    xl: "h-[400px]", // the size the old Flash animations used
  };

  const heightClass = heightClassMap[height];
  const roundedClass = rounded ? "rounded-2xl" : "";

  // Decide which media to show
  const mediaSrc = image?.filename || video?.filename;
  const isVideo = !!video?.filename && !image?.filename;

  if (!mediaSrc) return null; // nothing to render

  return (
    <figure {...storyblokEditable(blok)}>
      <div className={`relative ${heightClass} ${roundedClass} overflow-hidden ${isVideo ? "flex items-center justify-center" : ""}`}>
        {isVideo ? (
          // Click to play (no autoplay, so nothing moves on its own: WCAG 2.2.2),
          // loops once started, no sound track. Sized to the video itself (never
          // cropped or letterboxed), so the controls only cover the picture.
          // "#t=0.1" makes browsers (incl. iOS Safari) show the first frame before play.
          <video
            src={`${mediaSrc}#t=0.1`}
            className={`block w-auto h-auto max-w-full ${heightClass ? "max-h-full" : ""} ${roundedClass}`}
            controls
            loop
            muted
            playsInline
            preload="metadata"
            aria-label={caption || video.alt || undefined}
          />
        ) : (
          <img
            {...sbImage(mediaSrc, { sizes: "(min-width: 768px) 50vw, 100vw" })}
            loading="lazy"
            alt={image.alt || ""}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      {caption && <figcaption className="text-center text-gray-600 py-2 text-sm">{caption}</figcaption>}
    </figure>
  );
};

export default MediaBlock;
