// Checks a static export (out/) before it is deployed. Exits 1 on any failure.
//   npm run test:export        (after npm run build:export)
// Needs STORYBLOK_PUBLIC_TOKEN to list the published pages; also checks that
// no Storyblok token (public or preview, whichever are set) ended up in a file.
import fs from "node:fs";
import path from "node:path";

const OUT = process.argv[2] || "out";
const failures = [];
const fail = (msg) => failures.push(msg);
const exists = (p) => fs.existsSync(path.join(OUT, p));

// Load .env.local for local runs (CI passes real environment variables).
if (fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const publicToken = process.env.STORYBLOK_PUBLIC_TOKEN;
if (!publicToken) {
  console.error("STORYBLOK_PUBLIC_TOKEN is not set.");
  process.exit(1);
}
if (!fs.existsSync(OUT)) {
  console.error(`${OUT}/ not found. Run "npm run build:export" first.`);
  process.exit(1);
}

// 1. Every published Storyblok page was exported.
const res = await fetch(
  `https://api.storyblok.com/v2/cdn/links?version=published&per_page=1000&token=${publicToken}`
);
if (!res.ok) {
  console.error(`Storyblok cdn/links returned HTTP ${res.status}`);
  process.exit(1);
}
const slugs = Object.values((await res.json()).links)
  .filter((l) => !l.is_folder && l.slug !== "global-settings")
  .map((l) => l.slug);
for (const slug of slugs) {
  const file = slug === "home" ? "index.html" : `${slug}/index.html`;
  if (!exists(file)) fail(`missing page: /${slug === "home" ? "" : slug + "/"} (${file})`);
}

// 2. Site-level files.
for (const f of ["404.html", "sitemap.xml", "robots.txt", ".htaccess"]) {
  if (!exists(f)) fail(`missing ${f}`);
}
if (exists("sitemap.xml")) {
  const locs = (fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8").match(/<loc>/g) || []).length;
  if (locs !== slugs.length) fail(`sitemap.xml has ${locs} URLs, expected ${slugs.length}`);
}

// 3. Internal links in the HTML point at pages or files that exist.
//    (Links inside closed accordions are rendered in the browser and aren't checked.)
const linkTargetExists = (href) => {
  const u = decodeURIComponent(href.split("#")[0].split("?")[0]);
  if (u === "/" || u === "") return true;
  const p = path.join(OUT, u);
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return true;
  return fs.existsSync(path.join(p, "index.html"));
};
const brokenLinks = new Map();
(function walkLinks(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) { if (name !== "_next") walkLinks(p); }
    else if (name.endsWith(".html")) {
      for (const m of fs.readFileSync(p, "utf8").matchAll(/<a\b[^>]*href="(\/[^"/][^"]*|\/)"/g)) {
        if (!linkTargetExists(m[1])) {
          if (!brokenLinks.has(m[1])) brokenLinks.set(m[1], []);
          brokenLinks.get(m[1]).push(path.relative(OUT, p).replace(/\\/g, "/"));
        }
      }
    }
  }
})(OUT);
for (const [href, pages] of brokenLinks) fail(`broken internal link ${href} on ${pages.length} page(s), e.g. ${pages[0]}`);

// 4. Heading outline of every page: exactly one <h1>, and no skipped levels
//    going down (h2 -> h4). Going back up (h4 -> h2) is fine.
//    (Headings inside closed accordions aren't in the HTML; the accessibility
//    scan opens them and checks those.)
(function walkHeadings(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) { if (name !== "_next") walkHeadings(p); }
    else if (name === "index.html" || name === "404.html") {
      const rel = path.relative(OUT, p).replace(/\\/g, "/");
      const levels = [...fs.readFileSync(p, "utf8").matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
      const h1s = levels.filter((l) => l === 1).length;
      if (h1s !== 1) fail(`${rel} has ${h1s} <h1> elements (expected exactly 1)`);
      for (let i = 1; i < levels.length; i++) {
        if (levels[i] > levels[i - 1] + 1) {
          fail(`${rel} skips a heading level: h${levels[i - 1]} -> h${levels[i]}`);
          break;
        }
      }
    }
  }
})(OUT);

// 5. Text files: no tokens, no relative ../images paths.
const tokens = [publicToken, process.env.STORYBLOK_PREVIEW_TOKEN].filter(Boolean);
const TEXT = /\.(html|js|txt|json|xml|css|map|rsc)$/i;
let scanned = 0;
(function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (TEXT.test(name)) {
      scanned++;
      const body = fs.readFileSync(p, "utf8");
      const rel = path.relative(OUT, p).replace(/\\/g, "/");
      if (tokens.some((t) => body.includes(t))) fail(`Storyblok token found in ${rel}`);
      if (name.endsWith(".html") && /(src|href)="\.\.\/images\//.test(body)) fail(`relative ../images path in ${rel}`);
    }
  }
})(OUT);

console.log(`Checked ${slugs.length} published pages and ${scanned} text files in ${OUT}/.`);
if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n- ` + failures.join("\n- "));
  process.exit(1);
}
console.log("Smoke test passed.");
