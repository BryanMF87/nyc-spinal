// Single source of truth for the site's security headers and Content Security Policy.
// Used by: scripts/generate-htaccess.mjs (writes public/.htaccess and vercel.json),
// next.config.mjs (preview, server mode) and scripts/a11y-scan.mjs (CI enforces it).
// After editing, run `npm run htaccess` and commit the regenerated files; CI fails if
// they drift from this file.
//
// Rollout: ENFORCE = false sends the full policy as Content-Security-Policy-Report-Only
// (browsers log what they would block, nothing breaks) next to the enforced
// frame-ancestors-only policy we already had. After a clean week (nightly CI + one
// Visual Editor session with DevTools open), set ENFORCE = true and regenerate.
// Inventory and test results: docs/CSP.md.

export const ENFORCE = false;

const FRAME_ANCESTORS = "frame-ancestors 'self' https://app.storyblok.com";

// What the published site loads (static export: GoDaddy and the Vercel stand-in).
const STATIC = {
  "default-src": ["'self'"],
  // Next.js inlines hydration scripts; a static export can't use per-request nonces.
  "script-src": ["'self'", "'unsafe-inline'"],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "https://a.storyblok.com"],
  // blob: = video captions built in the browser from the Storyblok `captions` field
  "media-src": ["'self'", "blob:", "https://a.storyblok.com"],
  "connect-src": ["'self'", "https://api.iconify.design", "https://api2.iconify.design"],
  "frame-src": ["https://www.google.com/maps/embed"],
  "font-src": ["'self'"],
  "manifest-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
};

// Preview (server mode, the Visual Editor's iframe) additionally loads the Storyblok
// bridge and Vercel's preview toolbar.
const PREVIEW = {
  ...STATIC,
  "script-src": [...STATIC["script-src"], "https://app.storyblok.com", "https://vercel.live"],
  "connect-src": [...STATIC["connect-src"], "https://vercel.live"],
  "frame-src": [...STATIC["frame-src"], "https://vercel.live"],
};

const serialize = (directives, enforce) =>
  [...Object.entries(directives).map(([k, v]) => `${k} ${v.join(" ")}`), FRAME_ANCESTORS, ...(enforce ? ["upgrade-insecure-requests"] : [])].join("; ");

export const STATIC_POLICY = serialize(STATIC, ENFORCE);
export const PREVIEW_POLICY = serialize(PREVIEW, ENFORCE);
// The policy CI enforces in its own test server, so any violation also shows up as
// broken behaviour. Without upgrade-insecure-requests: the CI server is plain
// http://127.0.0.1, and upgrading its own requests to https would break every page.
export const STATIC_POLICY_FOR_CI = serialize(STATIC, false);

// [header, value] pairs for a deployment. HSTS is added by Apache (.htaccess) and by
// Vercel itself, so it isn't listed here.
export function securityHeaders(policy) {
  return [
    ...(ENFORCE
      ? [["Content-Security-Policy", policy]]
      : [["Content-Security-Policy", FRAME_ANCESTORS], ["Content-Security-Policy-Report-Only", policy]]),
    ["X-Content-Type-Options", "nosniff"],
    ["Referrer-Policy", "strict-origin-when-cross-origin"],
    ["Permissions-Policy", "camera=(), microphone=(), geolocation=()"],
  ];
}
