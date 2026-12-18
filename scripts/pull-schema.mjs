// Pulls the Storyblok content model into storyblok/schema/ so it lives in git:
// one file per component, the component folders, the datasources (colour options)
// and the space's languages. Read-only (GET requests only).
//
//   npm run schema:pull        then review `git diff storyblok/schema` and commit
//
// Run it after any change to components, folders or datasources in Storyblok, so
// git keeps the history and code changes can be reviewed against the schema
// (`npm run schema:check`, which also runs in CI, needs no token).
// Needs STORYBLOK_MANAGEMENT_TOKEN (a personal access token) in .env.local.
import fs from "node:fs";
import path from "node:path";

const SPACE = 296154492299094;
const OUT = "storyblok/schema";

if (fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const TOKEN = process.env.STORYBLOK_MANAGEMENT_TOKEN;
if (!TOKEN) {
  console.error("STORYBLOK_MANAGEMENT_TOKEN is not set (a Storyblok personal access token, in .env.local).");
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(p) {
  for (let i = 0; i < 6; i++) {
    const res = await fetch(`https://mapi.storyblok.com/v1/spaces/${SPACE}/${p}`, { headers: { Authorization: TOKEN } });
    if (res.status === 429) { await sleep(1500 * (i + 1)); continue; }
    if (!res.ok) throw new Error(`GET ${p} -> HTTP ${res.status}`);
    await sleep(350);
    return res.json();
  }
  throw new Error(`GET ${p}: rate limited`);
}

// Stable JSON: sorted object keys (arrays keep their order), so diffs only show real changes.
const sortKeys = (x) =>
  Array.isArray(x) ? x.map(sortKeys)
  : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sortKeys(x[k])]))
  : x;
const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(sortKeys(data), null, 2) + "\n");
};

const { components, component_groups: groups } = await get("components?per_page=300");
const groupName = Object.fromEntries(groups.map((g) => [g.uuid, g.name]));

// Start clean so components deleted in Storyblok disappear from git too.
fs.rmSync(OUT, { recursive: true, force: true });

for (const c of components) {
  write(`${OUT}/components/${c.name}.json`, {
    name: c.name,
    display_name: c.display_name ?? null,
    description: c.description ?? null,
    folder: groupName[c.component_group_uuid] ?? null,
    is_root: !!c.is_root, // a content type (a story can be made from it)
    is_nestable: !!c.is_nestable, // can be placed inside other bloks
    preview_image: c.image ?? null, // thumbnail shown in the block library
    preview_field: c.preview_field ?? null,
    preview_tmpl: c.preview_tmpl ?? null,
    color: c.color ?? null,
    icon: c.icon ?? null,
    internal_tags: (c.internal_tags_list || []).map((t) => t.name).sort(),
    schema: c.schema,
  });
}

write(`${OUT}/folders.json`, groups
  .map((g) => ({ name: g.name, uuid: g.uuid, parent: g.parent_uuid ? groupName[g.parent_uuid] ?? g.parent_uuid : null }))
  .sort((a, b) => a.name.localeCompare(b.name)));

const { datasources } = await get("datasources?per_page=100");
for (const d of datasources) {
  const { datasource_entries: entries } = await get(`datasource_entries?datasource_id=${d.id}&per_page=1000`);
  write(`${OUT}/datasources/${d.slug}.json`, {
    name: d.name,
    slug: d.slug,
    entries: entries.map((e) => ({ name: e.name, value: e.value })),
  });
}

const { space } = await get("");
write(`${OUT}/space.json`, {
  default_language: space.default_lang_name ?? space.options?.default_lang_name ?? null,
  languages: (space.languages || []).map((l) => ({ code: l.code, name: l.name })),
});

console.log(`${OUT}: ${components.length} components, ${groups.length} folders, ${datasources.length} datasources`);
console.log(`display names: ${components.filter((c) => c.display_name).length}/${components.length}, preview images: ${components.filter((c) => c.image).length}/${components.length}`);
