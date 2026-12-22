import { createContext, useContext } from "react";
import { storyblokEditable } from "@storyblok/react";
import { getThemeClass } from "./themeClass.js";
import { sbSrc } from "@/lib/sb-image";
import { SectionLevel } from "@/lib/heading-level";

// What every section looks like: background colour or image, width, vertical
// spacing, gap and text alignment (the shared "Style" fields), plus the
// heading-level rules. Section (section_wrapper) and every block that can sit
// directly in a page body render through it, so they all look alike.

// True inside a section, so a block that can be a section knows not to wrap
// itself a second time.
const InSection = createContext(false);

const widthOptions = {
  small: "max-w-3xl",
  medium: "max-w-5xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
  full: "max-w-none",
};

const gapOptions = {
  none: "gap-0",
  sm: "gap-8",
  md: "gap-12",
  lg: "gap-14",
  xl: "gap-16",
};

// `blok` supplies the Style fields and the editor marker; `bloks` is the
// section's content, used for heading levels; `children` is that content drawn.
// `useGap` is false for sections that hold a single block: with nothing to
// space apart, a gap setting would do nothing (and `gap` can mean something
// else on that block, e.g. the space between Two columns' columns).
export default function SectionShell({ blok, bloks, children, useGap = true }) {
  const {
    background_color = "bg-light-gray",
    background_image,
    background_image_opacity,
    spacing_vertical,
    text_align,
    width,
    gap,
  } = blok;

  const themeClass = getThemeClass(background_color);
  // Centred text is centred from tablet up and left-aligned on phones (below 768px),
  // where long centred lines are hard to read. Captions that belong to a centred
  // picture or logo row stay centred at every size.
  const alignClass = text_align === "text-center" ? "text-left md:text-center" : text_align;
  const widthClass = widthOptions[width];
  const gapClass = useGap ? gapOptions[gap] : "";

  return (
    <section
        {...storyblokEditable(blok)}
        className={`relative w-full overflow-hidden ${background_color} ${themeClass} ${alignClass}`}
    >

      {/* Background layer */}
      {background_image?.filename && (
        <div
          className="absolute z-0 inset-0 bg-cover bg-center"
          style={background_image?.filename
            ? {
                backgroundImage: `url(${sbSrc(background_image.filename, 2000)})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                opacity: `${background_image_opacity}%`,
              }
            : {}
          }
        ></div>
      )}

      {/* Content layer */}
      <div
        className={`${widthClass} ${spacing_vertical} relative z-10 items-start mx-auto px-4 grid grid-cols-1 md:px-6 lg:px-8`}
      >

        {/* Body block */}
        <div className={`grid grid-cols-1 ${gapClass}`}>
          <InSection.Provider value={true}>
            <SectionLevel bloks={bloks}>
              {children}
            </SectionLevel>
          </InSection.Provider>
        </div>
      </div>
    </section>
  );
}

// Lets a block work both ways: inside a Section it draws as it always has;
// placed directly in a page body it becomes a section itself, using its own
// Style fields. `gap: true` only for blocks that put several things in the
// section (Logo list: header plus logos).
export function asSection(Block, { gap = false } = {}) {
  function SectionBlock({ blok }) {
    const inSection = useContext(InSection);
    if (inSection) return <Block blok={blok} />;
    return (
      <SectionShell blok={blok} bloks={[blok]} useGap={gap}>
        <Block blok={blok} />
      </SectionShell>
    );
  }
  SectionBlock.displayName = `asSection(${Block.displayName || Block.name || "Block"})`;
  return SectionBlock;
}
