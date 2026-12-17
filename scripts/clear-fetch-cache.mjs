// Runs before every static-export build (npm "prebuild:export"): deletes Next.js's
// cached Storyblok responses so the build always fetches the published content
// as it is now, and the cache doesn't grow with every build. See EXPORT_CV in
// src/lib/storyblok-server.js for the second safeguard.
import fs from "node:fs";
fs.rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
