// Rebuild the public PAX previews on macOS: node scripts/generate-pax-previews.mjs
// Only files listed in the public manifest are read. Original PNGs stay untouched.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const assets = fileURLToPath(new URL("../public/pax-xl/assets/", import.meta.url));
let catalog;
runInNewContext(readFileSync(join(assets, "manifest.js"), "utf8"), {
  window: { PAX_ASSETS: { register: (entries) => { catalog = entries; } } },
});
const previews = join(assets, "preview");
mkdirSync(previews, { recursive: true });
const files = [...new Set(Object.values(catalog))].sort();
for (const file of files) {
  if (!/^[\w-]+\.png$/.test(file)) throw new Error("Invalid public asset filename: " + file);
  execFileSync("sips", ["-Z", "640", join(assets, file), "--out", join(previews, file)]);
}
writeFileSync(join(previews, "manifest.js"), "window.PAX_ASSETS.registerPreviews(" + JSON.stringify(files, null, 2) + ");\n");
