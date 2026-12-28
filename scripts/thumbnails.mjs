// Block thumbnails: screenshots of blocks as they appear on the site, set as each
// block's preview image in Storyblok's block library ("+ Add block" menu).
//
//   npm.cmd run build                              server-mode build (this script serves it)
//   npm run thumbnails -- story_list               shoot, upload and set these blocks
//   npm run thumbnails -- --all                    every block in use (Sections, Elements, Globals)
//   npm run thumbnails -- card@about#2             pick the instance: the third Card on /about/
//   npm run thumbnails -- --dry story_list         screenshots only, into .thumbnails/ (nothing uploaded)
//
// Pages are opened in editor mode (signed like the Visual Editor's preview, with draft
// content), where every block carries an editor marker the script can find. Each block
// is shot from the first page (preferred pages first) where it's visible.
// Uploading adds a new asset to the asset folder "Block thumbnails" and points the
// block at it; a thumbnail it replaces stays in Assets (listed at the end) until
// someone deletes it there.
// Needs in .env.local: STORYBLOK_PUBLIC_TOKEN and STORYBLOK_PREVIEW_TOKEN, plus
// STORYBLOK_MANAGEMENT_TOKEN unless --dry. Chrome: CHROME_PATH or the default install.
import fs from "node:fs";
import http from "node:http";
import crypto from "node:crypto";
import next from "next";
import puppeteer from "puppeteer-core";

if (fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const SPACE = "296154492299094";
const PORT = Number(process.env.THUMBNAIL_PORT || 3020);
const OUT = ".thumbnails";
const ASSET_FOLDER = "Block thumbnails";
const { STORYBLOK_PUBLIC_TOKEN, STORYBLOK_PREVIEW_TOKEN, STORYBLOK_MANAGEMENT_TOKEN } = process.env;

// ---- what to shoot ---------------------------------------------------------
const args = process.argv.slice(2);
const DRY = args.includes("--dry");
const names = args.filter((a) => !a.startsWith("--"));
const SKIP = new Set(["seo", "location", "icon"]); // never visible on their own
const schema = Object.fromEntries(
  fs.readdirSync("storyblok/schema/components").map((f) => {
    const c = JSON.parse(fs.readFileSync(`storyblok/schema/components/${f}`, "utf8"));
    return [c.name, c];
  })
);
const inUse = Object.values(schema)
  .filter((c) => ["Sections", "Elements", "Globals"].includes(c.folder) && !SKIP.has(c.name))
  .map((c) => c.name);
const WANT = args.includes("--all") ? inUse : names.map((n) => n.split("@")[0]);
if (!WANT.length) {
  console.error("Name the blocks to shoot (e.g. npm run thumbnails -- story_list), or pass --all.");
  process.exit(1);
}
const unknown = WANT.filter((n) => !schema[n]);
if (unknown.length) {
  console.error(`Not in storyblok/schema: ${unknown.join(", ")}. Run npm run schema:pull if the block is new.`);
  process.exit(1);
}
if (!STORYBLOK_PUBLIC_TOKEN || !STORYBLOK_PREVIEW_TOKEN || (!DRY && !STORYBLOK_MANAGEMENT_TOKEN)) {
  console.error("Missing a Storyblok token in .env.local (see the top of this file).");
  process.exit(1);
}

// Instances chosen by hand because the first one found was a poor example
// (name -> page and index on it). "block@page#index" on the command line overrides.
const PINS = {
  heading: { page: "", index: 1 },
  subheading: { page: "", index: 1 },
  heading_group: { page: "", index: 1 },
  header_item: { page: "", index: 1 },
  rich_text: { page: "common-diagnoses", index: 1 },
  grid: { page: "about", index: 0 },
  button: { page: "disc-replacement-shah", index: 2 },
  link: { page: "common-diagnoses", index: 0 },
};
for (const a of names.filter((x) => x.includes("@"))) {
  const [n, rest] = a.split("@");
  const [pg, idx] = rest.split("#");
  PINS[n] = { page: pg === "home" ? "" : pg, index: Number(idx || 0) };
}
// Blocks drawn without an editor marker: found by a CSS selector instead.
const BY_SELECTOR = {
  faq_item: "main .border.border-gray-200.rounded-lg.overflow-hidden",
  accordion_item: "[data-blok-c*='\"accordion_group\"'] button[aria-expanded]",
};
// Pages tried first (where the earlier thumbnails came from), then every other published page.
const PREFERRED = ["", "about", "our-doctors", "neel-shah-md", "nathaniel-tindel-md", "common-diagnoses", "disc-replacement-shah", "spine-101", "contact", "insurance-forms", "before-your-visit", "got-your-back", "minimally-invasive-spine-surgery", "all-conditions", "all-procedures"];
const links = Object.values((await (await fetch(`https://api.storyblok.com/v2/cdn/links?version=published&per_page=1000&token=${STORYBLOK_PUBLIC_TOKEN}`)).json()).links);
const published = links.filter((l) => !l.is_folder && l.slug !== "global-settings").map((l) => (l.slug === "home" ? "" : l.slug));
const PAGES = [...PREFERRED.filter((p) => published.includes(p)), ...published.filter((p) => !PREFERRED.includes(p))];

// ---- serve the build in editor mode ------------------------------------------
const signed = (slug) => {
  const ts = Math.floor(Date.now() / 1000);
  const token = crypto.createHash("sha1").update(`${SPACE}:${STORYBLOK_PREVIEW_TOKEN}:${ts}`).digest("hex");
  return `http://localhost:${PORT}/${slug}${slug ? "/" : ""}?_storyblok_tk[space_id]=${SPACE}&_storyblok_tk[timestamp]=${ts}&_storyblok_tk[token]=${token}`;
};
const app = next({ dev: false });
await app.prepare();
const handle = app.getRequestHandler();
const server = http.createServer((req, res) => handle(req, res)).listen(PORT);
const chrome = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"].find((p) => p && fs.existsSync(p));
if (!chrome) { console.error("Chrome not found. Set CHROME_PATH."); process.exit(1); }
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--hide-scrollbars"] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });
fs.mkdirSync(OUT, { recursive: true });

// ---- find and shoot ----------------------------------------------------------
const MAXH = 900, PAD = 12, MINW = 360, MINH = 180;
const done = {};
const where = {};

// Marks the chosen instance with data-thumb="1"; returns whether one is visible.
const find = (name, skip) =>
  page.evaluate((name, sel, skip) => {
    const els = sel
      ? [...document.querySelectorAll(sel)]
      : [...document.querySelectorAll("[data-blok-c]")].filter((e) => {
          try { return JSON.parse(e.getAttribute("data-blok-c")).name === name; } catch { return false; }
        });
    const visible = els.filter((e) => {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e);
      return r.width > 4 && r.height > 4 && s.visibility !== "hidden" && s.display !== "none";
    });
    for (const e of document.querySelectorAll("[data-thumb]")) e.setAttribute("data-thumb", "0");
    const pick = visible[Math.min(skip, visible.length - 1)];
    if (pick) pick.setAttribute("data-thumb", "1");
    return !!pick;
  }, name, BY_SELECTOR[name] || null, skip);

async function shoot(name, slug) {
  const el = await page.$('[data-thumb="1"]');
  const menu = name === "sub_menu_item"; // open only while hovered: no scrolling
  if (!menu) await el.evaluate((e) => e.scrollIntoView({ block: "start" }));
  await page.evaluate(() => Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); }))));
  await new Promise((r) => setTimeout(r, 500));
  // The sticky site header would cover other blocks: hide it unless it's the subject.
  const global = ["header", "header_item", "sub_menu_item"].includes(name);
  await page.evaluate((hide) => {
    const h = [...document.querySelectorAll("[data-blok-c]")].find((e) => e.getAttribute("data-blok-c").includes('"name":"header"'));
    for (let e = h; e && e !== document.body; e = e.parentElement) {
      if (["fixed", "sticky"].includes(getComputedStyle(e).position)) e.style.visibility = hide ? "hidden" : "";
    }
  }, !global);
  // Page coordinates (the clip is measured from the top of the document).
  const box = await el.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; });
  // Small blocks get a minimum frame, centred on them, so they keep some context.
  const w = Math.max(MINW, box.width + 2 * PAD);
  const h = Math.min(MAXH, Math.max(MINH, box.height + 2 * PAD));
  const x = Math.min(Math.max(0, box.x + box.width / 2 - w / 2), 1280 - Math.min(w, 1280));
  const y = Math.max(0, box.y + Math.min(box.height, MAXH) / 2 - h / 2);
  await page.screenshot({ path: `${OUT}/${name}.png`, clip: { x, y, width: Math.min(w, 1280), height: h }, captureBeyondViewport: !menu });
  done[name] = true;
  where[name] = `/${slug}${slug ? "/" : ""} (${Math.round(box.width)}x${Math.round(box.height)})`;
}

for (const slug of PAGES) {
  const todo = WANT.filter((n) => !done[n] && (!PINS[n] || PINS[n].page === slug));
  if (!todo.length) { if (WANT.every((n) => done[n])) break; continue; }
  await page.goto(signed(slug), { waitUntil: "networkidle2", timeout: 60000 });
  if (slug === "" && !(await page.$("[data-blok-c]"))) {
    console.error("No editor markers: build in server mode first (npm.cmd run build), not build:export.");
    break;
  }
  await page.addStyleTag({ content: "*{transition:none!important;animation:none!important}" });
  for (const name of todo) {
    const skip = PINS[name]?.index || 0;
    let found = await find(name, skip);
    // Sub menus open on hover.
    if (!found && name === "sub_menu_item") {
      await page.evaluate(() => window.scrollTo(0, 0));
      for (const item of await page.$$("[data-blok-c*='\"header_item\"']")) { await item.hover(); if ((found = await find(name, skip))) break; }
    }
    // Closed accordion panels aren't in the page: open each in turn and look again.
    if (!found) {
      for (const b of await page.$$('main button[aria-expanded="false"]')) {
        try { await b.evaluate((x) => x.click()); } catch {}
        await new Promise((r) => setTimeout(r, 150));
        if ((found = await find(name, skip))) break;
      }
    }
    if (found) await shoot(name, slug);
  }
}
await browser.close();
server.close();
for (const n of WANT) console.log(n.padEnd(22), done[n] ? where[n] : "NOT FOUND");
const shot = WANT.filter((n) => done[n]);
if (DRY || !shot.length) {
  console.log(DRY ? `--dry: screenshots in ${OUT}/, nothing uploaded.` : "Nothing to upload.");
  process.exit(shot.length === WANT.length ? 0 : 1);
}

// ---- upload and set ----------------------------------------------------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (method, path, body) => {
  for (let i = 0; i < 8; i++) {
    const r = await fetch(`https://mapi.storyblok.com/v1/spaces/${SPACE}/${path}`, {
      method, headers: { Authorization: STORYBLOK_MANAGEMENT_TOKEN, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined,
    });
    if (r.status === 429) { await sleep(2000 * 2 ** i); continue; }
    const t = await r.text();
    if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
    await sleep(300);
    return t ? JSON.parse(t) : {};
  }
  throw new Error("Storyblok rate limit: try again later");
};
const cdnUrl = (u) => u.replace("https://s3.amazonaws.com/a.storyblok.com/", "https://a.storyblok.com/");
let folder = (await api("GET", "asset_folders")).asset_folders.find((f) => f.name === ASSET_FOLDER && !f.parent_id);
if (!folder) folder = (await api("POST", "asset_folders", { asset_folder: { name: ASSET_FOLDER, parent_id: null } })).asset_folder;
const components = (await api("GET", "components")).components;
const replaced = [];
for (const name of shot) {
  const file = `block-${name.replace(/_/g, "-")}.png`;
  const bytes = fs.readFileSync(`${OUT}/${name}.png`);
  const signedUpload = await api("POST", "assets", { filename: file, asset_folder_id: folder.id });
  const form = new FormData();
  for (const [k, v] of Object.entries(signedUpload.fields)) form.append(k, v);
  form.append("file", new Blob([bytes], { type: "image/png" }), file);
  const up = await fetch(signedUpload.post_url, { method: "POST", body: form });
  if (!up.ok && up.status !== 204) throw new Error(`${file}: upload failed (${up.status})`);
  await api("GET", `assets/${signedUpload.id}/finish_upload`);
  await api("PUT", `assets/${signedUpload.id}`, { asset: { alt: `Thumbnail of the ${name} block`, title: `${name} block thumbnail` } });
  const url = cdnUrl((await api("GET", `assets/${signedUpload.id}`)).filename);
  const size = Number((await fetch(url, { method: "HEAD" })).headers.get("content-length"));
  if (size !== bytes.length) throw new Error(`${file}: uploaded ${size} bytes, expected ${bytes.length}`);

  // Point the block at it; nothing else on the block changes.
  const c = components.find((x) => x.name === name);
  if (c.image) replaced.push(`${name}: ${c.image}`);
  await api("PUT", `components/${c.id}`, { component: { ...c, image: url } });
  const after = (await api("GET", "components")).components.find((x) => x.name === name);
  const rest = (x) => JSON.stringify({ ...x, image: undefined, updated_at: undefined });
  if (after.image !== url || rest(after) !== rest(c)) throw new Error(`${name}: the block didn't update as expected`);
  console.log(`${name}: thumbnail set (${url})`);
}
if (replaced.length) console.log(`Replaced thumbnails, still in Assets > ${ASSET_FOLDER} (delete there if unwanted):\n  ${replaced.join("\n  ")}`);
process.exit(shot.length === WANT.length ? 0 : 1);
