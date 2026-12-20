import { storyblokEditable, StoryblokComponent } from "@storyblok/react";
import { getThemeClass } from "./themeClass.js";
import IconifyIcon from "./IconifyIcon";
import Heading from "./Heading";


export function BasicCard({ blok }) {
  const {
    icon,
    heading,
    body,
    layout,
    background_color,
    shadow,
    heading_size,
  } = blok;

  // "section" gives the larger section-style heading (what Section card had);
  // empty or "card" keeps the card heading.
  const isSection = heading_size === "section";

  const themeClass = getThemeClass(background_color);

  const shadowClass = shadow ? "shadow-lg" : "";

  const CardHeading = heading && (
    isSection
      ? <Heading title={heading} kind="title" variant="section" />
      : <Heading title={heading} kind="item" variant="card" />
  );

  const Icon = icon.icon && (
    <IconifyIcon
      blok={icon}
      size={layout === "stack icon" ? "h-10 w-auto" : isSection ? "h-6 w-6" : "h-7 w-7"}
    />
  );

  const Body = body?.map((nestedBlok) => (
    <StoryblokComponent blok={nestedBlok} key={nestedBlok._uid} />
  ));

  return (
    <>
      {/* Default layout */}
      {layout === "default" && (
        <div
          {...storyblokEditable(blok)}
          className={`${background_color} ${themeClass} ${shadowClass} p-6 rounded-2xl items-start flex flex-col gap-4`}
        >
          <div className="flex items-center gap-2">
            {Icon}
            {CardHeading}
          </div>
          {Body}
        </div>
      )}

      {/* Stacked icon layout */}
      {layout === "stack icon" && (
        <div
          {...storyblokEditable(blok)}
          className={`${background_color} ${themeClass} ${shadowClass} p-6 rounded-2xl flex flex-col items-start gap-2`}
        >
          {Icon}
          {CardHeading}
          {Body}
        </div>
      )}

      {/* Indent body layout */}
      {layout === "indent body" && (
        <div
          {...storyblokEditable(blok)}
          className={`${background_color} ${themeClass} ${shadowClass} p-6 rounded-2xl`}
        >
          <div className="flex items-center space-x-4">
            <div className="py-2 px-3 rounded-lg box">{Icon}</div>
            {CardHeading}
          </div>

          <div className={isSection ? "mt-2 pl-16" : "pl-16 ml-1"}>
            {Body}
          </div>
        </div>
      )}
    </>
  );
}