// The `seo` blok's fields become <head> tags in generateMetadata()
// (src/app/[[...slug]]/page.js). This component stays registered so Storyblok
// doesn't report the blok as missing, but renders nothing itself.
const SEO = () => null;

export default SEO;
