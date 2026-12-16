// BUILD_MODE=export  -> static HTML in out/ for GoDaddy (and the Vercel stand-in)
// BUILD_MODE unset   -> normal server mode (Vercel `preview`: drafts + live editing)
const isExport = process.env.BUILD_MODE === "export";

// Temporary shims so the existing CRA components run unchanged during the
// migration. Phase 2 replaces these imports with next/link and generateMetadata.
const shims = {
  "react-router-dom": "./src/lib/shims/react-router-dom.jsx",
  "react-helmet-async": "./src/lib/shims/react-helmet-async.jsx",
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isExport && { output: "export" }),
  trailingSlash: true, // about/index.html: plain folders, which suits Apache
  images: { unoptimized: true },
  turbopack: { resolveAlias: shims },
  webpack: (config) => {
    for (const [name, file] of Object.entries(shims)) {
      config.resolve.alias[name] = new URL(file, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
    }
    return config;
  },
};

export default nextConfig;
