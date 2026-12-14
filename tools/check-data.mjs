import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { checkDirectory, reviewReason, sources } from "../public/directory.js";

const current = new URL("../public/data/cafes.json", import.meta.url);
const read = file => JSON.parse(readFileSync(file, "utf8"));

function compare(previous, next) {
  const before = new Map(previous.map(cafe => [cafe.id, cafe]));
  for (const cafe of next) {
    const old = before.get(cafe.id);
    before.delete(cafe.id);
    if (!old) {
      console.log(`Added ${cafe.id} — ${cafe.name}, ${cafe.address}, ${cafe.city}`);
      continue;
    }
    const keys = new Set([...Object.keys(old), ...Object.keys(cafe)]);
    for (const key of keys) {
      if (!isDeepStrictEqual(old[key], cafe[key])) {
        console.log(`Changed ${cafe.id}.${key} — ${JSON.stringify(old[key])} → ${JSON.stringify(cafe[key])}`);
      }
    }
  }
  for (const id of before.keys()) console.log(`Removed ${id} — check existing bookmarks before publishing`);
}

try {
  const draft = process.argv[2];
  const { cafes, errors } = checkDirectory(read(draft ?? current));
  const links = new Set(cafes.flatMap(sources));
  console.log(`${cafes.length} valid cafés, ${links.size} distinct source links. Offline checks only.`);
  for (const [city, rows] of Object.entries(Object.groupBy(cafes, cafe => cafe.city))) {
    console.log(`${city} — ${rows.length}`);
  }
  for (const cafe of cafes) {
    const reason = reviewReason(cafe);
    if (reason) console.warn(`${cafe.id} — ${reason} (${cafe.checkedOn}) ${cafe.source}`);
  }
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else if (draft) {
    compare(read(current), cafes);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
