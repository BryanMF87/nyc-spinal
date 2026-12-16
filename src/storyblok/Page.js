import { StoryblokComponent, storyblokEditable } from "@storyblok/react";

// The `seo` blok on a page is turned into <head> tags by generateMetadata().
const Page = ({ blok }) => (
  <div {...storyblokEditable(blok)}>
    {blok.body?.map((childBlok) => (
      <StoryblokComponent blok={childBlok} key={childBlok._uid} />
    ))}
  </div>
);

export default Page;
