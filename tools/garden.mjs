// Only regenerate marked facts. Editorial explanations belong to the reviewer.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDirectory, sources } from "../public/js/directory.js";
import { inBayArea, inCalifornia } from "../public/js/geography.js";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const mode = process.argv[2];
if (!["--check", "--write"].includes(mode)) throw new Error("Use --check or --write");

const read = path => readFileSync(path, "utf8");
const { cafes, errors } = checkDirectory(JSON.parse(read("public/data/cafes.json")));
if (errors.length) throw new Error(errors.join("\n"));
const cityCount = rows => new Set(rows.map(c => c.city)).size;
const california = cafes.filter(inCalifornia);
const total = `${cafes.length} cafés in ${cityCount(cafes)} cities`;
const coverage = `California accounts for ${california.length} locations in ${cityCount(california)} cities, including ${cafes.filter(inBayArea).length} in the Bay Area.`;
const maps = readdirSync("public/maps").filter(name => name.endsWith(".svg")).length;
const references = new Set(cafes.flatMap(sources)).size;

function replaceBlock(path, body) {
  const text = read(path);
  const start = "<!-- garden:coverage -->";
  const end = "<!-- /garden:coverage -->";
  if (text.split(start).length !== 2 || text.split(end).length !== 2 || text.indexOf(start) > text.indexOf(end)) {
    throw new Error(`Check coverage markers in ${path}`);
  }
  return text.slice(0, text.indexOf(start) + start.length) + "\n" + body + "\n" + text.slice(text.indexOf(end));
}

const updates = new Map([
  ["README.md", replaceBlock("README.md", `The [directory](public/data/cafes.json) covers **${total}** with ${maps} offline street maps. ${coverage}`)],
  ["public/docs/index.html", replaceBlock("public/docs/index.html", `<p>The guide covers <strong>${total}</strong> and cites ${references} distinct source links. ${coverage}</p>`)],
]);

const chapters = readdirSync("public/docs").filter(name => name.endsWith(".html"));
for (const path of ["README.md", "AGENTS.md", ...chapters.map(name => "public/docs/" + name)]) {
  const text = updates.get(path) ?? read(path);
  const pattern = path.endsWith(".md") ? /\]\(([^)]+)\)/g : /(?:href|src)="([^"]+)"/g;
  for (const [, link] of text.matchAll(pattern)) {
    if (/^(?:[a-z]+:|#)/i.test(link)) continue;
    const target = resolve(dirname(path), link.split(/[?#]/)[0]);
    if (!existsSync(target)) throw new Error(`${path} links to missing ${link}`);
  }
}

for (const [path, text] of updates) {
  if (read(path) === text) continue;
  if (mode === "--check") throw new Error(`Stale ${path}. Run node tools/garden.mjs --write`);
  writeFileSync(path, text);
  console.log("Updated", path);
}
if (mode === "--write") {
  execFileSync("python3", ["app.py", "--prepare-static"]);
} else {
  const expected = execFileSync("python3", ["-c", "import app; print(app.precache_manifest(), end='')"], { encoding: "utf8" });
  if (read("public/precache.js") !== expected) throw new Error("Stale precache manifest. Run node tools/garden.mjs --write");
}
console.log("Checked directory coverage, local documentation links and the precache manifest.");
