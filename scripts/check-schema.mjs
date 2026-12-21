// Checks the React code against the committed Storyblok schema (storyblok/schema/,
// from `npm run schema:pull`). No token needed: runs in CI.
//   npm run schema:check
// Fails on:
//   - a component in the code map (src/lib/storyblok-components.js) that doesn't exist in Storyblok
//   - a usable component (not in the depreciated folder) with no React component
//   - a blocks field that allows a component that doesn't exist
// Warns on:
//   - code-map entries for components in the depreciated folder
//   - fields a React component reads from `blok` that its schema doesn't have
//     (the class of bug where the mobile menu read `title` from a blok that has `label`;
//     found with a pattern match, so a warning may be a false alarm)
import fs from "node:fs";
import path from "node:path";

const SCHEMA = "storyblok/schema/components";
const MAP_FILE = "src/lib/storyblok-components.js";

// Known, intentional exceptions. Each needs a reason; review them when they change.
const EXCEPTIONS = {
  // in the code map, but not a Storyblok component
  codeOnly: {
    header_item_mobile: "React-only: Header.jsx renders HeaderItemMobile itself from header_item data",
    card_grid: "TEMPORARY: code is ready (content model Phase 1); the Storyblok block is created in Phase 3, which removes this line",
    two_columns: "TEMPORARY: new name, mapped before the Storyblok rename (content model Phase 2); remove once renamed",
    cta_section: "TEMPORARY: new name, mapped before the Storyblok rename (content model Phase 2); remove once renamed",
    heading_group: "TEMPORARY: new name, mapped before the Storyblok rename (content model Phase 2); remove once renamed",
    treatment_card: "TEMPORARY: new name, mapped before the Storyblok rename (content model Phase 2); remove once renamed",
    image_card: "TEMPORARY: new name, mapped before the Storyblok rename (content model Phase 2); remove once renamed",
    accordion_content: "TEMPORARY: new name, mapped before the Storyblok rename (content model Phase 2); remove once renamed",
    rich_text: "TEMPORARY: new name, mapped before the Storyblok rename (content model Phase 2); remove once renamed",
    table: "TEMPORARY: new name, mapped before the Storyblok rename (content model Phase 2); remove once renamed",
  },
  // Storyblok components with no entry in the code map
  noReactComponent: {
    accordion_item: "rendered by its parent, AccordionGroup",
    location: "unused; kept for possible future use (decision 2026-12-18)",
    physician: "unused content type; kept for possible future use (decision 2026-12-18)",
  },
};
// Fields every blok has.
const BUILT_IN = new Set(["_uid", "component", "_editable"]);

const failures = [];
const warnings = [];

if (!fs.existsSync(SCHEMA)) {
  console.error(`${SCHEMA} not found. Run "npm run schema:pull" first.`);
  process.exit(1);
}
const schema = Object.fromEntries(
  fs.readdirSync(SCHEMA).filter((f) => f.endsWith(".json")).map((f) => {
    const c = JSON.parse(fs.readFileSync(path.join(SCHEMA, f), "utf8"));
    return [c.name, c];
  })
);
const deprecated = (name) => schema[name]?.folder === "depreciated";

// The code map: `name: Component,` entries plus the import path of each component.
const mapSrc = fs.readFileSync(MAP_FILE, "utf8");
const imports = Object.fromEntries([...mapSrc.matchAll(/^import\s+(\w+)\s+from\s+"@\/([^"]+)";/gm)].map((m) => [m[1], m[2]]));
// Accepts `name: Component,` and `name: asSection(Component),` (blocks that can also be sections).
const mapped = Object.fromEntries([...mapSrc.matchAll(/^\s+([a-z0-9_]+):\s*(?:asSection\()?([A-Z]\w*)(?:,\s*\{[^}]*\})?\)?,/gm)].map((m) => [m[1], m[2]]));

// 1) code map -> Storyblok
for (const name of Object.keys(mapped)) {
  if (!schema[name] && !EXCEPTIONS.codeOnly[name]) failures.push(`code map has "${name}", but Storyblok has no such component`);
  else if (deprecated(name)) warnings.push(`code map still maps "${name}", which is in the depreciated folder`);
}
// 2) Storyblok -> code map
for (const c of Object.values(schema)) {
  if (deprecated(c.name) || mapped[c.name] || EXCEPTIONS.noReactComponent[c.name]) continue;
  failures.push(`Storyblok component "${c.name}" (${c.folder ?? "no folder"}) has no React component in the code map`);
}
// 3) allowed blocks must exist
for (const c of Object.values(schema)) {
  for (const [field, def] of Object.entries(c.schema || {})) {
    if (def.type !== "bloks") continue;
    for (const allowed of def.component_whitelist || []) {
      if (!schema[allowed]) failures.push(`${c.name}.${field} allows "${allowed}", which doesn't exist`);
    }
  }
}
// 4) fields read in React vs fields in the schema (warnings)
const resolveFile = (p) => ["", ".jsx", ".js"].map((ext) => `src/${p}${ext}`).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
for (const [name, comp] of Object.entries(mapped)) {
  const file = imports[comp] && resolveFile(imports[comp]);
  if (!file || !schema[name]) continue;
  const src = fs.readFileSync(file, "utf8");
  const read = new Set([...src.matchAll(/\bblok\??\.(\w+)/g)].map((m) => m[1]));
  for (const m of src.matchAll(/const\s*\{([^}]*)\}\s*=\s*blok\b/g)) {
    for (const part of m[1].split(",")) {
      const key = part.trim().split(/[:=\s]/)[0];
      if (key && !key.startsWith("...")) read.add(key);
    }
  }
  const fields = new Set(Object.keys(schema[name].schema || {}));
  const missing = [...read].filter((f) => !BUILT_IN.has(f) && !fields.has(f) && !fields.has(f.replace(/__i18n__\w+$/, "")));
  if (missing.length) warnings.push(`${file} (${name}) reads blok.${missing.join(", blok.")}, which ${missing.length > 1 ? "aren't fields" : "isn't a field"} of "${name}"`);
}

console.log(`Checked ${Object.keys(schema).length} Storyblok components against ${Object.keys(mapped).length} code-map entries.`);
if (warnings.length) console.log(`\nWarnings (${warnings.length}):\n- ` + warnings.join("\n- "));
if (failures.length) {
  console.error(`\nFailures (${failures.length}):\n- ` + failures.join("\n- "));
  process.exit(1);
}
console.log("\nSchema check passed.");
