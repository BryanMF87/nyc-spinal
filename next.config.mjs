// BUILD_MODE=export  -> static HTML in out/ for GoDaddy (and the Vercel stand-in)
// BUILD_MODE unset   -> normal server mode (Vercel `preview`: drafts + live editing)
import { securityHeaders, PREVIEW_POLICY } from "./security-headers.mjs";

const isExport = process.env.BUILD_MODE === "export";
// `next dev` needs eval and a hot-reload websocket, which the policy would block.
const isDev = process.env.NODE_ENV !== "production";

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isExport && { output: "export" }),
  trailingSlash: true, // about/index.html: plain folders, which suits Apache
  images: { unoptimized: true },
  // Server mode only (static exports ignore headers(); they get .htaccess / vercel.json,
  // both generated from security-headers.mjs).
  ...(!isExport && !isDev && {
    async headers() {
      return [{ source: "/:path*", headers: securityHeaders(PREVIEW_POLICY).map(([key, value]) => ({ key, value })) }];
    },
  }),
};

export default nextConfig;
