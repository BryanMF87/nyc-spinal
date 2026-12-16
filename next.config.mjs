// BUILD_MODE=export  -> static HTML in out/ for GoDaddy (and the Vercel stand-in)
// BUILD_MODE unset   -> normal server mode (Vercel `preview`: drafts + live editing)
const isExport = process.env.BUILD_MODE === "export";

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isExport && { output: "export" }),
  trailingSlash: true, // about/index.html: plain folders, which suits Apache
  images: { unoptimized: true },
};

export default nextConfig;
