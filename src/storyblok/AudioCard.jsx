import { storyblokEditable } from "@storyblok/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useHeadingTag } from "@/lib/heading-level";
import TranscriptToggle, { hasRichText } from "@/components/TranscriptToggle";

const AudioCard = ({ blok }) => {
  const H = useHeadingTag("item"); // level follows the page structure
  const audioSrc = blok.audio_file?.filename || "";
  const transcriptHref = blok.link?.cached_url || "";

  return (
    <div
      {...storyblokEditable(blok)}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      {/* Icon above the content: cards sit in a ~355px column on every screen size,
          so a side-by-side icon left the heading, player and transcript too narrow. */}
      <div className="flex flex-col items-start gap-4">
        {/* Icon */}
        <div className="p-3 bg-sky-100 rounded-full">
          <Icon
            icon={blok.icon?.icon || "lucide:radio"}
            className="w-6 h-6 text-[#0062B1]"
          />
        </div>

        {/* Content */}
        {/* min-w-0: a long unbreakable word (e.g. a web address in a transcript)
            must not stretch this column past the card's edge */}
        <div className="w-full min-w-0">
          {blok.heading && (
            <H className="text-lg font-semibold text-[#003666] mb-4">
              {blok.heading}
            </H>
          )}

          {audioSrc && (
            <audio controls className="w-full mb-4">
              <source src={audioSrc} type="audio/mpeg" />
              Your browser does not support audio playback.
            </audio>
          )}

          {/* Transcript text on the page when there is one; otherwise the original link */}
          {hasRichText(blok.transcript) ? (
            <TranscriptToggle doc={blok.transcript} pdfHref={transcriptHref || undefined} />
          ) : blok.link && (
            <a
              href={transcriptHref}
              target={blok.link?.target || "_blank"}
              rel="noopener noreferrer"
              className="text-[#0062B1] hover:text-[#003666] flex items-center"
            >
              {blok.link_label}
              <Icon icon="lucide:arrow-right" className="w-4 h-4 ml-2" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default AudioCard;
