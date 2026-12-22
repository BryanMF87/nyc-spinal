import { storyblokEditable, StoryblokComponent } from "@storyblok/react";
import Heading from "./Heading";
import { sbImage } from "@/lib/sb-image";

// Logo list (logo_list): an optional header (Heading group), a small label and
// a row of logos. As a section, the header sits above the logos with the
// section's gap between them, the same as a Heading group placed above it.
const LogoList = ({ blok }) => (
  <>
    {blok.header?.map((h) => (
      <StoryblokComponent blok={h} key={h._uid} />
    ))}

    <div {...storyblokEditable(blok)} className="mx-auto w-full text-center">
      <Heading title={blok.heading} kind="item" variant="label" />

      <div className="flex flex-col items-center gap-6 mt-4 sm:flex-row sm:flex-wrap sm:justify-center">
        {(blok.logos || []).map((logo) => (
          <div
            key={logo.id}
            className="flex justify-center items-center w-40 h-16"
          >
            <img
              {...sbImage(logo.filename, { sizes: "200px", widths: [200, 400] })}
              loading="lazy"
              alt={logo.alt || "logo"}
              className="w-full h-full object-contain opacity-80 hover:opacity-100 transition-opacity duration-500"
              style={{
                filter:
                  "brightness(0) saturate(100%) invert(27%) sepia(15%) saturate(1642%) hue-rotate(182deg) brightness(97%) contrast(89%)",
              }}
            />
          </div>
        ))}
      </div>
    </div>
  </>
);

export default LogoList;
