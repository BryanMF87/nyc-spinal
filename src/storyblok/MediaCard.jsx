import { storyblokEditable } from "@storyblok/react";

import { useEffect, useState } from "react";
import Heading from "./Heading";
import TranscriptToggle, { hasRichText } from "@/components/TranscriptToggle";
import LinkBlok from "./LinkBlok";
import { sbImage } from "@/lib/sb-image";

const MediaCard = ({ blok }) => {
  const { asset, heading, text, link } = blok;

  const isVideo = (filename = "") => /\.(mp4|webm|ogg)$/i.test(filename);

  // Captions: WebVTT text from the `captions` field, served to the player as a
  // same-origin blob URL (no extra file to upload or host).
  const [captionsUrl, setCaptionsUrl] = useState(null);
  useEffect(() => {
    if (!blok.captions?.trim().startsWith("WEBVTT")) return;
    const url = URL.createObjectURL(new Blob([blok.captions], { type: "text/vtt" }));
    setCaptionsUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [blok.captions]);

  const roundTop = asset?.filename ? "rounded-t-none" : "rounded-t-xl";

  return (
    <div {...storyblokEditable(blok)} className="flex flex-col h-fit overflow-hidden shadow-lg bg-white rounded-xl theme-light">
      {/* Media */}
      {asset?.filename?.trim() && (
        <div className="relative bg-gray-100 w-full h-48 rounded-t-xl">
          {isVideo(asset.filename) ? (
            <video
              controls
              className="w-full h-48 object-cover rounded-t-xl"
              poster={asset.poster?.filename || undefined}
            >
              <source src={asset.filename} type="video/mp4" />
              {captionsUrl && <track kind="captions" srcLang="en" label="English" src={captionsUrl} />}
              Your browser does not support video playback.
            </video>
          ) : (
            <img
              {...sbImage(asset.filename, { sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" })}
              loading="lazy"
              alt={asset.alt || ""}
              className="w-full h-48 object-cover rounded-t-xl"
            />
          )}
        </div>
      )}

      {/* Content */}
      <div className={`flex flex-col gap-6 p-6 text-left ${roundTop}`}>
         {heading && (
          <Heading
            title={heading}
            kind="item"
            variant="card"
          />
        )}

        {text && <p>{text}</p>}

        {hasRichText(blok.transcript) && <TranscriptToggle doc={blok.transcript} />}

        {link?.[0] && <LinkBlok blok={link[0]} />}
      </div>
    </div>
  );
};

export default MediaCard;