// Assembles the client handoff package: the production site files for GoDaddy plus
// the install guide and project report. Run it through npm, which first builds the
// export with search indexing on and runs the smoke test:
//
//   npm.cmd run handoff                     build, test, scan, package
//   npm.cmd run handoff -- --allow-dirty    package with uncommitted changes (trial runs only)
//
// Output (git-ignored): handoff/nyc-spinal-website-<date>/
//   site/                   the files for the web root (public_html), including .htaccess
//   site.zip                the same files, for cPanel's upload-and-extract
//   INSTALL.pdf / .md       from docs/handoff/INSTALL.md
//   PROJECT_REPORT.pdf / .md  from docs/handoff/PROJECT_REPORT.md
//                           (PDFs printed by Chrome: tagged for screen readers, with bookmarks)
//   ACCESSIBILITY_SCAN.txt  the axe-core scan of this exact build
//   BUILD_INFO.txt          when, which commit, what was checked
//
// It refuses to package a build that isn't the production one (noindex, wrong
// domain, missing .htaccess), a build with a redirect pointing at a missing page,
// or a build that fails the accessibility scan.
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { marked } from "marked";
import puppeteer from "puppeteer-core";

const OUT = "out";
const DOMAIN = "https://nyspinaldisorders.com";
const DOCS = ["INSTALL.md", "PROJECT_REPORT.md"];
const CHROME = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((p) => p && fs.existsSync(p));

// Print styles for the PDFs: brand blues for headings and links, dark body text.
const PDF_CSS = `
  html { font-family: "Segoe UI", Arial, Helvetica, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1f2937; }
  body { margin: 0; }
  h1 { font-size: 20pt; line-height: 1.2; color: #003666; margin: 0 0 8pt; }
  h2 { font-size: 14pt; color: #003666; margin: 18pt 0 6pt; padding-bottom: 3pt; border-bottom: 1px solid #c9d6e3; break-after: avoid; }
  h3 { font-size: 11.5pt; color: #003666; margin: 12pt 0 4pt; break-after: avoid; }
  p, ul, ol { margin: 0 0 7pt; }
  ul, ol { padding-left: 18pt; }
  li { margin: 2pt 0; }
  a { color: #0062b1; }
  strong { color: #111827; }
  code { font-family: Consolas, "Courier New", monospace; font-size: 9pt; background: #f1f4f8; padding: 0 2pt; border-radius: 2pt; overflow-wrap: anywhere; }
  pre { background: #f1f4f8; padding: 6pt 8pt; border-radius: 3pt; white-space: pre-wrap; }
  pre code { background: none; padding: 0; }
  table { border-collapse: collapse; width: 100%; margin: 4pt 0 10pt; font-size: 9pt; }
  th, td { border: 1px solid #c9d6e3; padding: 4pt 6pt; text-align: left; vertical-align: top; }
  th { background: #eaf0f6; color: #003666; }
  tr { break-inside: avoid; }
`;
const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function writePdfs(dir) {
  if (!CHROME) throw new Error("Chrome not found for the PDFs. Set CHROME_PATH to your Chrome executable.");
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    for (const doc of DOCS) {
      const md = fs.readFileSync(path.join("docs", "handoff", doc), "utf8");
      const title = escapeHtml((md.match(/^# (.+)$/m) || [, doc])[1]);
      await page.setContent(
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${PDF_CSS}</style></head><body>${marked.parse(md)}</body></html>`,
        { waitUntil: "load" },
      );
      await page.pdf({
        path: path.join(dir, doc.replace(/\.md$/, ".pdf")),
        format: "Letter",
        margin: { top: "0.7in", bottom: "0.8in", left: "0.75in", right: "0.75in" },
        printBackground: true,
        tagged: true, // accessible PDF: headings, lists and tables are marked up for screen readers
        outline: true, // bookmarks from the headings
        displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: `<div style="font-family: Arial, sans-serif; font-size: 8px; color: #4b5563; width: 100%; text-align: center;">${title} · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>`,
      });
    }
  } finally {
    await browser.close();
  }
}
const allowDirty = process.argv.includes("--allow-dirty");

const fail = (msg) => {
  console.error(`\nHandoff stopped: ${msg}`);
  process.exit(1);
};
const read = (f) => fs.readFileSync(path.join(OUT, f), "utf8");
const git = (...args) => spawnSync("git", args, { encoding: "utf8" }).stdout.trim();

// ---- 1. Is this the production build? -----------------------------------------
if (!fs.existsSync(OUT)) fail("out/ doesn't exist. Run `npm.cmd run handoff`, which builds it first.");
for (const f of [".htaccess", "404.html", "robots.txt", "sitemap.xml", "index.html"]) {
  if (!fs.existsSync(path.join(OUT, f))) fail(`out/${f} is missing.`);
}
const robots = read("robots.txt");
if (/Disallow:\s*\/\s*$/m.test(robots) || !robots.includes(`Sitemap: ${DOMAIN}/sitemap.xml`)) {
  fail("robots.txt blocks search engines, so this isn't the production build. Build with ALLOW_INDEXING=true (`npm.cmd run handoff` does).");
}
// The 404 page (404.html and its 404/index.html copy) is noindex on purpose.
const htmlFiles = fs.readdirSync(OUT, { recursive: true }).map((f) => String(f).replace(/\\/g, "/")).filter((f) => f.endsWith(".html"));
const noindex = htmlFiles.filter((f) => !/^(404\.html|404\/index\.html|_not-found)/.test(f) && /<meta name="robots" content="[^"]*noindex/.test(read(f)));
if (noindex.length) fail(`${noindex.length} page(s) are marked noindex, e.g. ${noindex[0]}. Build with ALLOW_INDEXING=true.`);
if (!read("index.html").includes(`<link rel="canonical" href="${DOMAIN}`)) fail(`the home page's canonical URL isn't ${DOMAIN}. Check SITE_URL.`);
const pages = (read("sitemap.xml").match(/<loc>/g) || []).length;

// ---- 2. Do all redirects land on a real page? -----------------------------------
// Active rules and the ones commented out while they await the client's confirmation.
const redirects = { active: [], awaiting: [] };
for (const line of read(".htaccess").split(/\r?\n/)) {
  const m = line.match(/^(#\s*)?RewriteRule \^(\S+?)\/\?\$ https:\/\/%\{HTTP_HOST\}(\/\S*) \[R=301/);
  if (m) (m[1] ? redirects.awaiting : redirects.active).push({ from: `/${m[2]}`, to: m[3] });
}
const missing = (list) => list.filter((r) => !fs.existsSync(path.join(OUT, r.to, "index.html")));
if (missing(redirects.active).length) fail(`redirect target(s) missing: ${missing(redirects.active).map((r) => `${r.from} -> ${r.to}`).join(", ")}`);
if (missing(redirects.awaiting).length) console.warn(`Warning: unconfirmed redirect target(s) missing: ${missing(redirects.awaiting).map((r) => r.to).join(", ")}`);
console.log(`Production build: ${pages} pages, indexing on, ${redirects.active.length} redirects active and ${redirects.awaiting.length} awaiting confirmation, all targets exist.`);

// ---- 3. Traceability ---------------------------------------------------------------
const commit = git("rev-parse", "--short", "HEAD");
const branch = git("rev-parse", "--abbrev-ref", "HEAD");
const dirty = git("status", "--porcelain") !== "";
if (dirty && !allowDirty) fail("there are uncommitted changes, so the package couldn't be traced to a commit. Commit first, or pass --allow-dirty for a trial run.");

const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
const dest = path.join("handoff", `nyc-spinal-website-${date}`);
fs.rmSync(dest, { recursive: true, force: true }); // only ever this script's own output
fs.mkdirSync(dest, { recursive: true });

// ---- 4. Accessibility scan of this exact build, saved as evidence ------------------
console.log("\nRunning the accessibility scan (every page, desktop and phone, all menus and accordions opened)...");
const scanLog = [];
const code = await new Promise((resolve) => {
  const child = spawn(process.execPath, ["scripts/a11y-scan.mjs", "--list"], { stdio: ["ignore", "pipe", "pipe"] });
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", (d) => {
      process.stdout.write(d);
      scanLog.push(String(d));
    });
  }
  child.on("close", resolve);
});
const scanText = scanLog.join("");
if (code !== 0) {
  fs.rmSync(dest, { recursive: true, force: true });
  fail("the accessibility scan failed (output above). Nothing was packaged.");
}
const scanSummary = (scanText.match(/\d+ page views scanned\.[^\n]*/) || ["(summary line not found)"])[0];
fs.writeFileSync(
  path.join(dest, "ACCESSIBILITY_SCAN.txt"),
  [
    "Automated accessibility scan of the files in site/",
    `Run: ${date} ${time} (local time), with axe-core, WCAG 2.0 and 2.1 Level A and AA rules plus best practices.`,
    "Every page is scanned at desktop (1366 px) and phone (390 px) width, then again with each menu and accordion opened.",
    "Automated tools find only part of all accessibility problems; see the project report (PROJECT_REPORT.pdf) for the manual checks and limits.",
    "",
    scanText
      .split(/\r?\n/)
      .filter((l) => !/^\s*scanned \d+ page views\.\.\.$/.test(l)) // progress lines
      .join("\n")
      .replace(/ at http:\/\/127\.0\.0\.1:\d+/, ", served locally from these files")
      .trim(),
    "",
  ].join("\n"),
);

// ---- 5. Copy the site and the documents ---------------------------------------------
const site = path.join(dest, "site");
fs.cpSync(OUT, site, { recursive: true }); // includes .htaccess
for (const doc of DOCS) fs.copyFileSync(path.join("docs", "handoff", doc), path.join(dest, doc));
try {
  await writePdfs(dest);
} catch (e) {
  fs.rmSync(dest, { recursive: true, force: true });
  fail(`making the PDFs failed: ${e.message}`);
}

let files = 0;
let bytes = 0;
for (const f of fs.readdirSync(site, { recursive: true }).map(String)) {
  const st = fs.statSync(path.join(site, f));
  if (st.isFile()) {
    files++;
    bytes += st.size;
  }
}

// ---- 6. site.zip: the contents of site/ at the zip's top level ----------------------
const zip = path.resolve(dest, "site.zip");
const entries = fs.readdirSync(site);
const zipped =
  process.platform === "win32"
    ? spawnSync(path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe"), ["-a", "-c", "-f", zip, ...entries], { cwd: site, encoding: "utf8" })
    : spawnSync("zip", ["-r", "-q", zip, ...entries], { cwd: site, encoding: "utf8" });
if (zipped.status !== 0) fail(`creating site.zip failed: ${zipped.stderr || zipped.error}`);
const listing =
  process.platform === "win32"
    ? spawnSync(path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe"), ["-t", "-f", zip], { encoding: "utf8" }).stdout
    : spawnSync("unzip", ["-Z1", zip], { encoding: "utf8" }).stdout;
const names = new Set(listing.split(/\r?\n/).map((n) => n.replace(/^\.\//, "")));
const zipFiles = [...names].filter((n) => n && !n.endsWith("/")).length;
if (!names.has(".htaccess") || !names.has("index.html") || zipFiles !== files) {
  fail(`site.zip doesn't match site/ (${zipFiles} files in the zip, ${files} in site/, .htaccess ${names.has(".htaccess") ? "present" : "missing"}).`);
}

// ---- 7. BUILD_INFO.txt -------------------------------------------------------------------
fs.writeFileSync(
  path.join(dest, "BUILD_INFO.txt"),
  [
    "New York Center for Spinal Disorders website: build information",
    "",
    `Built:              ${date} ${time} (local time)`,
    `Code version:       commit ${commit} (branch ${branch})${dirty ? ", WITH UNCOMMITTED CHANGES (trial build, not for the client)" : ""}`,
    "Content:            everything published in Storyblok at build time (English)",
    `Pages:              ${pages}, plus the 404 page`,
    `Domain:             ${DOMAIN} (canonical URLs and sitemap)`,
    "Search indexing:    allowed (robots.txt allows crawling and lists sitemap.xml)",
    `Redirects:          ${redirects.active.length} active, ${redirects.awaiting.length} awaiting confirmation (see the install guide)`,
    `Files:              ${files} files, ${(bytes / 1024 / 1024).toFixed(1)} MB (site/ and site.zip hold the same files)`,
    "",
    "Checks passed on this build:",
    "- smoke test: every published page exported, sitemap complete, no access tokens in any file, one <h1> per page, no skipped heading levels",
    "- production settings: indexing on, canonical domain, .htaccess and 404 page present, every active redirect lands on a real page",
    `- accessibility scan: ${scanSummary} (full output in ACCESSIBILITY_SCAN.txt)`,
    "",
  ].join("\n"),
);

console.log(`\nPackage ready: ${path.resolve(dest)}`);
console.log(`  site/ and site.zip: ${files} files, ${(bytes / 1024 / 1024).toFixed(1)} MB`);
console.log(`  ${[...DOCS.map((d) => d.replace(/\.md$/, ".pdf")), ...DOCS, "ACCESSIBILITY_SCAN.txt", "BUILD_INFO.txt"].join(", ")}`);
if (dirty) console.log("  Trial build: made with uncommitted changes. Commit and run again before giving it to the client.");
