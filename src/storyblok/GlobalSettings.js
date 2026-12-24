import { StoryblokComponent, storyblokEditable } from "@storyblok/react";

// The Global settings content type (`global_settings`): the site header and footer.
// SiteShell places them around every page; this component only renders the
// global-settings story itself, so the header and footer can be edited in the
// Visual Editor.
const GlobalSettings = ({ blok }) => (
  <div {...storyblokEditable(blok)}>
    {[...(blok.header ?? []), ...(blok.footer ?? [])].map((childBlok) => (
      <StoryblokComponent blok={childBlok} key={childBlok._uid} />
    ))}
  </div>
);

export default GlobalSettings;
