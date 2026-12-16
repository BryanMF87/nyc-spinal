import { sbImage } from "@/lib/sb-image";
const MediaBlock = ({ blok }) => {
  const { image, video, height, rounded } = blok;

  // Default height if none selected
  const heightClassMap = {
    default: "",
    sm: "h-48",
    md: "h-64",
    lg: "h-80",
  };

  const heightClass = heightClassMap[height];
  const roundedClass = rounded ? "rounded-2xl" : ""; 
  

  // Decide which media to show
  const mediaSrc = image?.filename || video?.filename;
  const isVideo = !!video?.filename && !image?.filename;

  if (!mediaSrc) return null; // nothing to render

  return (
    <div className={`relative ${heightClass} ${roundedClass} overflow-hidden`}>
      {isVideo ? (
        <video
            src={mediaSrc}
            className="w-full h-full object-cover"
            controls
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
  );
};

export default MediaBlock;
