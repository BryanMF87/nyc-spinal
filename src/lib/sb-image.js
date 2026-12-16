// Responsive images through Storyblok's image service.
// Appending /m/<width>x0 to an asset URL makes Storyblok's CDN resize it
// (height 0 = keep aspect ratio) and serve WebP to browsers that accept it.
// Anything that isn't a resizable Storyblok image (SVG, GIF, video, local
// /images/... files) is returned unchanged.

const STORYBLOK_ASSET = /^https:\/\/a(-[a-z]{2})?\.storyblok\.com\/f\//;
const RESIZABLE = /\.(jpe?g|png|webp)$/i;
const DEFAULT_WIDTHS = [640, 1024, 1600, 2400];

export function isResizable(src) {
  return typeof src === "string" && STORYBLOK_ASSET.test(src) && RESIZABLE.test(src);
}

// Storyblok asset URLs carry the original size: /f/<space>/<w>x<h>/<hash>/<name>
function originalWidth(src) {
  const m = src.match(/\/f\/\d+\/(\d+)x\d+\//);
  return m ? Number(m[1]) : Infinity;
}

// One resized URL, never wider than the original (no upscaling).
export function sbSrc(src, width) {
  if (!isResizable(src)) return src;
  const w = Math.min(width, originalWidth(src));
  return `${src}/m/${w}x0`;
}

// Props to spread onto <img>: src, srcSet and sizes.
//   <img {...sbImage(image.filename, { sizes: "(min-width: 768px) 33vw, 100vw" })} alt="" />
// sizes tells the browser how wide the image is on screen, so it can pick
// the smallest file from srcSet. Default: full viewport width.
export function sbImage(src, { sizes = "100vw", widths = DEFAULT_WIDTHS } = {}) {
  if (!isResizable(src)) return { src };
  const max = originalWidth(src);
  const usable = [...new Set(widths.map((w) => Math.min(w, max)))];
  return {
    src: sbSrc(src, usable[usable.length - 1]),
    srcSet: usable.map((w) => `${src}/m/${w}x0 ${w}w`).join(", "),
    sizes,
  };
}
