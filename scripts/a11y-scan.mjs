// Accessibility scan of the static export with axe-core (WCAG 2.0/2.1 A + AA,
// plus best practices), at desktop and phone widths.
//
//   npm run test:a11y                 scan out/ (run npm run build:export first)
//   npm run test:a11y -- --base https://nyc-spinal.vercel.app   scan a live site
//   npm run test:a11y -- --pages / /about/      only these paths
//
// Each page is scanned as loaded, then every control with aria-expanded="false"
// (accordions, menus) is opened one at a time and the panel it reveals is scanned.
// Also enforces the site's Content Security Policy (security-headers.mjs) in its own
// server and fails on any violation.
// Exit code 1 if any WCAG A/AA violation is found, or any of the best-practice
// rules in ENFORCED. Other best-practice findings and KNOWN issues are printed
// as warnings only.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import puppeteer from "puppeteer-core";
import { STATIC_POLICY_FOR_CI } from "../security-headers.mjs";

const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"];
const WCAG = /^wcag2(1)?a{1,2}$/;

// Best-practice rules treated as failures: the page outline must stay valid.
const ENFORCED = new Set(["page-has-heading-one", "heading-order", "empty-heading"]);

// Known issues tracked elsewhere (TODO.md / docs/ACCESSIBILITY_AUDIT.md).
// A match turns a failure into a warning. Keep this list short and explained.
const KNOWN = [
  // e.g. { id: "rule-id", match: (node) => node.target.includes("..."), why: "tracked in TODO.md" }
];

// ---- arguments ---------------------------------------------------------------
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return null;
  const vals = [];
  for (let j = i + 1; j < args.length && !args[j].startsWith("--"); j++) vals.push(args[j]);
  return vals;
};
const OUT = "out";
let base = opt("--base")?.[0]?.replace(/\/$/, "");
let paths = opt("--pages");

// ---- built-in static server for out/ (trailing slash + 404.html, like Apache) -
let server;
if (!base) {
  if (!fs.existsSync(OUT)) {
    console.error('out/ not found. Run "npm run build:export" first, or pass --base <url>.');
    process.exit(1);
  }
  const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
    ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon",
    ".webp": "image/webp", ".txt": "text/plain", ".xml": "application/xml", ".woff2": "font/woff2" };
  server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    let file = path.join(OUT, url);
    if (url.endsWith("/")) file = path.join(file, "index.html");
    else if (!path.extname(url) && fs.existsSync(path.join(file, "index.html"))) {
      res.writeHead(301, { Location: url + "/" });
      return res.end();
    }
    if (!path.resolve(file).startsWith(path.resolve(OUT))) {
      res.writeHead(403);
      return res.end();
    }
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      // HTML is served with the site's Content Security Policy, enforced, so anything the
      // policy would block both breaks visibly and is reported (see CSP below).
      res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", ...(path.extname(file) === ".html" && { "Content-Security-Policy": STATIC_POLICY_FOR_CI }) });
      return fs.createReadStream(file).pipe(res);
    }
    res.writeHead(404, { "Content-Type": types[".html"], "Content-Security-Policy": STATIC_POLICY_FOR_CI });
    fs.createReadStream(path.join(OUT, "404.html")).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
}

if (!paths) {
  // Every page in the sitemap, plus the 404 page.
  const xml = server
    ? fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8")
    : await (await fetch(base + "/sitemap.xml")).text();
  paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  paths.push("/this-page-does-not-exist/");
}

// ---- browser ------------------------------------------------------------------
const chromeCandidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const executablePath = chromeCandidates.find((p) => fs.existsSync(p));
if (!executablePath) {
  console.error("Chrome not found. Set CHROME_PATH to your Chrome executable.");
  process.exit(1);
}
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: process.platform === "linux" ? ["--no-sandbox"] : [],
});

const VIEWPORTS = {
  desktop: { width: 1366, height: 900 },
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true },
};

async function axeOn(page, selector) {
  return page.evaluate(
    async (selector, tags) => {
      const context = selector ? document.querySelector(selector) : document;
      if (!context) return [];
      const r = await window.axe.run(context, { runOnly: { type: "tag", values: tags } });
      return r.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        tags: v.tags,
        nodes: v.nodes.map((n) => ({ target: n.target.join(" "), html: n.html.slice(0, 140) })),
      }));
    },
    selector,
    TAGS
  );
}

async function scanPage(p, viewportName) {
  const page = await browser.newPage();
  await page.setViewport(VIEWPORTS[viewportName]);
  // Reduced motion: no parallax mid-scan.
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  // Collect Content Security Policy violations (only meaningful with our own server,
  // which sends the policy; a live site sends its own, report-only during rollout).
  await page.evaluateOnNewDocument(() => {
    window.__csp = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      window.__csp.push(`${e.effectiveDirective} blocked ${e.blockedURI || "(inline)"}${e.sourceFile ? " in " + e.sourceFile.split("/").pop() : ""}`));
  });
  await page.goto(base + p, { waitUntil: "networkidle2", timeout: 60000 });
  await page.evaluate(AXE);
  const found = await axeOn(page, null);

  // Open each collapsed control in turn and scan what it reveals.
  const toggles = await page.$$eval('[aria-expanded="false"]', (els) =>
    els.filter((e) => e.offsetParent !== null).length
  );
  for (let i = 0; i < toggles; i++) {
    const controlled = await page.evaluate((i) => {
      const els = [...document.querySelectorAll('[aria-expanded="false"]')].filter((e) => e.offsetParent !== null);
      const el = els[i];
      if (!el) return null;
      el.click();
      return el.getAttribute("aria-controls");
    }, i);
    await new Promise((r) => setTimeout(r, 150));
    if (controlled) found.push(...(await axeOn(page, `[id="${controlled}"]`)));
  }
  const csp = [...new Set(await page.evaluate(() => window.__csp || []))];
  if (csp.length) found.push({ id: "csp-violation", impact: "serious", help: "Content Security Policy violation (security-headers.mjs)",
    tags: ["wcag2a"], nodes: csp.map((c) => ({ target: p, html: c })) }); // tagged so it counts as a failure
  await page.close();
  return found;
}

// ---- run (a few pages in parallel) -------------------------------------------
const jobs = paths.flatMap((p) => Object.keys(VIEWPORTS).map((v) => [p, v]));
const failures = new Map(); // id -> { v, where: Set, nodes: Map }
const warnings = new Map();
let done = 0;
async function worker() {
  while (jobs.length) {
    const [p, v] = jobs.shift();
    let violations;
    try {
      violations = await scanPage(p, v);
    } catch (e) {
      violations = [{ id: "scan-error", impact: "critical", help: e.message.slice(0, 160), tags: ["wcag2a"], nodes: [{ target: p, html: "" }] }];
    }
    for (const v0 of violations) {
      for (const node of v0.nodes) {
        const known = KNOWN.find((k) => k.id === v0.id && k.match(node));
        const isWcag = v0.tags.some((t) => WCAG.test(t)) || ENFORCED.has(v0.id);
        const bucket = !known && isWcag ? failures : warnings;
        const key = known ? `${v0.id} (known: ${known.why})` : v0.id;
        if (!bucket.has(key)) bucket.set(key, { v: v0, where: new Set(), nodes: new Map() });
        const e = bucket.get(key);
        e.where.add(`${v} ${p}`);
        if (!e.nodes.has(node.html)) e.nodes.set(node.html, node.target);
      }
    }
    done++;
    if (done % 20 === 0) console.log(`  scanned ${done} page views...`);
  }
}
console.log(`Scanning ${paths.length} pages x ${Object.keys(VIEWPORTS).length} viewports at ${base}`);
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
server?.close();

const print = (title, map) => {
  if (!map.size) return;
  console.log(`\n${title}`);
  for (const [key, e] of map) {
    console.log(`- ${key} [${e.v.impact}] ${e.v.help}`);
    console.log(`    ${e.where.size} page view(s), e.g. ${[...e.where].slice(0, 3).join("; ")}`);
    for (const [html, target] of [...e.nodes].slice(0, 3)) console.log(`    ${target}: ${html.replace(/\s+/g, " ")}`);
  }
};
print("WARNINGS (best practice or known issues; not failing):", warnings);
print("FAILURES (WCAG 2.1 A/AA, heading outline, Content Security Policy):", failures);
console.log(`\n${done} page views scanned. ${failures.size} failing rule(s), ${warnings.size} warning rule(s).`);
// --list: name every page scanned (the handoff package keeps this as evidence).
if (args.includes("--list")) console.log(`\nPages scanned (${paths.length}), each at ${Object.keys(VIEWPORTS).join(" and ")} width:\n${paths.map((p) => `  ${p}`).join("\n")}`);
process.exit(failures.size ? 1 : 0);
