// Read-only discovery for editors. Keep community candidates outside the published guide.
import { readFileSync } from "node:fs";
import { checkDirectory, isSignal } from "../public/js/directory.js";
import { collectListings, distance, searchOpenStreetMap } from "../public/js/discovery.js";

const read = file => JSON.parse(readFileSync(file, "utf8"));
const [lat, lng, file] = process.argv.slice(2);
const point = { lat: Number(lat), lng: Number(lng) };

try {
  if (!lat?.trim() || !lng?.trim() || !(Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180)) {
    throw new Error("Usage: node tools/discover.mjs LATITUDE LONGITUDE [overpass.json]");
  }
  const { cafes, errors } = checkDirectory(read(new URL("../public/data/cafes.json", import.meta.url)));
  if (errors.length) throw new Error(errors.join("\n"));
  const data = file ? read(file) : await searchOpenStreetMap(point);
  const candidates = collectListings(data, point, cafes).map(cafe => ({
    name: cafe.name, address: cafe.address, city: cafe.city, lat: cafe.lat, lng: cafe.lng,
    source: cafe.source, website: cafe.website, signals: cafe.tags.filter(isSignal),
    miles: Number(distance(point, cafe).toFixed(2)),
  })).sort((a, b) => b.signals.length - a.signals.length || a.miles - b.miles);
  console.log(JSON.stringify({
    attribution: "© OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright",
    candidates,
  }, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
