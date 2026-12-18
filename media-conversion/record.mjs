// Records each Flash animation (played by Ruffle in headless Chrome) to an MP4.
// Runs in .github/workflows/convert-animations.yml (Ruffle, puppeteer-core and
// ffmpeg are installed there, not in the project).
//   node media-conversion/record.mjs <node_modules dir with ruffle + puppeteer-core> <outdir>
// Writes per animation: <name>.mp4 (silent H.264, one loop), <name>.jpg (poster),
// <name>-frames.jpg (contact sheet for review), plus results.json.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const [modulesDir, outDir] = process.argv.slice(2);
const require = createRequire(path.join(modulesDir, "package.json"));
const puppeteer = require("puppeteer-core");
const ruffleDir = path.dirname(require.resolve("@ruffle-rs/ruffle/package.json"));
const cfg = JSON.parse(fs.readFileSync(new URL("./animations.json", import.meta.url), "utf8"));
fs.mkdirSync(outDir, { recursive: true });
const work = fs.mkdtempSync(path.join(outDir, "work-"));

// Static server: Ruffle's files under /ruffle/, the SWFs and the player page at /.
const types = { ".js": "text/javascript", ".wasm": "application/wasm", ".html": "text/html", ".swf": "application/x-shockwave-flash" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  const f = u.startsWith("/ruffle/") ? path.join(ruffleDir, u.slice(8)) : path.join(work, u);
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const results = [];
for (const item of cfg.items) {
  const swf = path.join(work, `${item.name}.swf`);
  const res = await fetch(item.url); // read-only download from the original space's public CDN
  if (!res.ok) throw new Error(`${item.name}: download ${res.status}`);
  fs.writeFileSync(swf, Buffer.from(await res.arrayBuffer()));

  // Stage size from the SWF header (RECT in twips) to keep the aspect ratio.
  const zlib = await import("node:zlib");
  let body = fs.readFileSync(swf); body = body.slice(0, 3).toString() === "CWS" ? zlib.inflateSync(body.slice(8)) : body.slice(8);
  const nbits = body[0] >> 3; let bits = "";
  for (let i = 0; i < Math.ceil((5 + nbits * 4) / 8); i++) bits += body[i].toString(2).padStart(8, "0");
  const rv = (k) => parseInt(bits.substr(5 + k * nbits, nbits), 2);
  // CSS size = stage size x cssScale; the page renders at dpr device pixels per CSS px.
  const W = Math.round((rv(1) - rv(0)) / 20 * cfg.cssScale), Hh = Math.round((rv(3) - rv(2)) / 20 * cfg.cssScale);
  const OW = Math.round(W * cfg.dpr / 2) * 2, OH = Math.round(Hh * cfg.dpr / 2) * 2; // output pixels, even for H.264

  fs.writeFileSync(path.join(work, `${item.name}.html`), `<!doctype html><html><body style="margin:0;background:${cfg.background};overflow:hidden">
<div id="c" style="width:${W}px;height:${Hh}px"></div>
<script>window.RufflePlayer={config:{autoplay:"on",unmuteOverlay:"hidden",splashScreen:false,letterbox:"on",contextMenu:"off",
 backgroundColor:"${cfg.background}",wmode:"opaque",preferredRenderer:"canvas",logLevel:"error",showSwfDownload:false}};</script>
<script src="/ruffle/ruffle.js"></script>
<script>const p=window.RufflePlayer.newest().createPlayer();p.style.width="${W}px";p.style.height="${Hh}px";
document.getElementById("c").appendChild(p);p.load({url:"/${item.name}.swf"}).then(()=>{window.__loaded=true}).catch(e=>{window.__error=String(e)});</script></body></html>`);

  const page = await browser.newPage();
  await page.setViewport({ width: W, height: Hh, deviceScaleFactor: cfg.dpr });
  await page.goto(`${base}/${item.name}.html`, { waitUntil: "load" });
  await page.waitForFunction("window.__loaded || window.__error", { timeout: 60000 });
  const err = await page.evaluate(() => window.__error);
  if (err) throw new Error(`${item.name}: Ruffle failed: ${err}`);
  await new Promise((r) => setTimeout(r, 1500)); // let the first frames render

  const webm = path.join(work, `${item.name}.webm`);
  const rec = await page.screencast({ path: webm });
  await new Promise((r) => setTimeout(r, (cfg.seconds + 1.5) * 1000));
  await rec.stop();
  await page.close();

  const mp4 = path.join(outDir, `${item.name}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "0.5", "-t", String(cfg.seconds), "-i", webm,
    "-vf", `fps=30,scale=${OW}:${OH}:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-crf", "20", "-preset", "slow",
    "-movflags", "+faststart", "-an", mp4]);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "1", "-i", mp4, "-frames:v", "1", "-q:v", "3", path.join(outDir, `${item.name}.jpg`)]);
  // contact sheet: 4 frames across the loop, for review
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp4, "-vf", `fps=4/${cfg.seconds},scale=240:-2,tile=4x1`, "-frames:v", "1", "-q:v", "4", path.join(outDir, `${item.name}-frames.jpg`)]);
  const duration = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4]).toString().trim());
  const entry = { name: item.name, caption: item.caption, width: OW, height: OH, seconds: Math.round(duration * 100) / 100, bytes: fs.statSync(mp4).size };
  results.push(entry);
  console.log(`${item.name}: ${OW}x${OH}, ${entry.seconds}s, ${(entry.bytes / 1024).toFixed(0)} KB`);
}
await browser.close(); server.close();
fs.rmSync(work, { recursive: true, force: true });
fs.writeFileSync(path.join(outDir, "results.json"), JSON.stringify({ ruffle: cfg.ruffle, background: cfg.background, results }, null, 1));
