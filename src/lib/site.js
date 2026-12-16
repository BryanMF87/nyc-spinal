export const SITE_URL = (process.env.SITE_URL || "https://nyspinaldisorders.com").replace(/\/$/, "");
export const SITE_NAME = "New York Center for Spinal Disorders";
export const DEFAULT_DESCRIPTION =
  "Expert spine care in New York City. Board-certified orthopedic surgeons specializing in minimally invasive spine treatments.";
export const PHONE_DISPLAY = "(212) 249-3840";
export const PHONE_HREF = "tel:+12122493840";
// Only the GoDaddy production deploy sets ALLOW_INDEXING=true.
export const ALLOW_INDEXING = process.env.ALLOW_INDEXING === "true";
