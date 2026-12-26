import { isSignal, validLink } from "./directory.js";

export const radiusMiles = 2;
export const normalize = text => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

// Great-circle distance in miles. Both points use the guide's lat/lng format.
export function distance(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((a.lat - b.lat) * rad / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((a.lng - b.lng) * rad / 2) ** 2;
  return 2 * 3959 * Math.asin(Math.sqrt(Math.min(h, 1)));
}

// Preferences come first. A café cannot recommend itself through its own bookmark.
export function recommend(places, tastes, bookmarks) {
  const ranked = places.map(cafe => {
    const matches = cafe.tags.filter(tag => tastes.has(tag));
    const similar = cafe.tags.filter(tag => isSignal(tag) && !tastes.has(tag) &&
      bookmarks.some(other => other.id !== cafe.id && other.tags.includes(tag)));
    return { ...cafe, matches, similar };
  });
  return ranked.sort((a, b) =>
    b.matches.length - a.matches.length ||
    b.similar.length - a.similar.length ||
    Number(b.tags.some(isSignal)) - Number(a.tags.some(isSignal)) ||
    (a.miles ?? 0) - (b.miles ?? 0)
  );
}

// Visits and notes stay on this device, keyed by café id. Ignore damaged entries.
export function readJournal(value) {
  const entries = value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : [];
  return new Map(entries.flatMap(([id, entry]) => {
    const visited = /^\d{4}-\d{2}-\d{2}$/.test(entry?.visited) && Number.isFinite(Date.parse(entry.visited)) ? entry.visited : "";
    const note = typeof entry?.note === "string" ? entry.note : "";
    return visited || note ? [[id, { visited, note }]] : [];
  }));
}

function searchable(text) {
  return normalize(text).replace(/['’]/g, "").replace(/[+&]/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\bpourover\b/g, "pour over").trim();
}

function matchesTerms(cafe, terms) {
  if (!terms.length) return true;
  const text = searchable([
    cafe.name, cafe.neighborhood, cafe.address, cafe.city, cafe.state, ...cafe.tags,
    cafe.description, ...(cafe.highlights ?? []),
  ].join(" "));
  // An initial such as "K" in "K St" should stand on its own.
  return terms.every(term => term.length === 1 && terms.length > 1
    ? text.split(" ").includes(term)
    : text.includes(term));
}

// The caller chooses which listings are visible (guide, community or saved).
// Apply all constraints before ranking, so pagination always uses the full result.
export function searchCafes(directory, {
  query = "", city, region, filters = [], signalsOnly = false,
  sort = "guide", position, tastes = new Set(), bookmarks = [],
} = {}) {
  const nearby = city === "nearby";
  if (nearby && !position) return [];
  const inScope = region ?? (cafe => !city || nearby || cafe.city === city);
  const required = [...filters];
  const terms = searchable(query).split(" ").filter(Boolean);
  // Match state codes in the directory exactly to avoid matching "or" in "origin".
  const state = terms.find(term => term.length === 2 &&
    directory.some(cafe => cafe.state === term.toUpperCase()))?.toUpperCase();
  let matches = directory.filter(cafe =>
    inScope(cafe) &&
    (!state || cafe.state === state) &&
    (!signalsOnly || cafe.tags.some(isSignal)) &&
    required.every(tag => cafe.tags.includes(tag)) &&
    matchesTerms(cafe, terms)
  );
  if (position && (nearby || sort === "distance" || sort === "personal")) {
    matches = matches.map(cafe => ({ ...cafe, miles: distance(position, cafe) }));
    if (nearby) matches = matches.filter(cafe => cafe.miles <= radiusMiles);
  }
  if (sort === "personal") return recommend(matches, tastes, bookmarks);
  if (sort === "distance" && position) matches.sort((a, b) => a.miles - b.miles);
  if (sort === "name") matches.sort((a, b) => a.name.localeCompare(b.name));
  return matches;
}

export async function searchOpenStreetMap(point) {
  // Rounding moves the center by at most 0.8 km. Trim to the real radius locally.
  const center = [point.lat, point.lng].map(n => n.toFixed(2)).join(",");
  const meters = Math.ceil(radiusMiles * 1609.344 + 800);
  const query = `[out:json][timeout:15];nwr["amenity"="cafe"]["name"](around:${meters},${center});out center;`;
  const url = new URL("https://overpass-api.de/api/interpreter");
  url.searchParams.set("data", query);
  const response = await fetch(url, {
    signal: AbortSignal.timeout(20000), credentials: "omit", referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw new Error(`Overpass returned ${response.status}`);
  return response.json();
}

const clean = value => typeof value === "string" ? value.trim().slice(0, 180) : "";

// Nodes have coordinates directly. Ways and relations use their bounding box center.
export function mapListing(element) {
  if (!element || !["node", "way", "relation"].includes(element.type) ||
      !Number.isSafeInteger(element.id) || element.id <= 0) return null;
  const { type, id, tags } = element;
  const name = clean(tags?.name);
  const { lat, lon: lng } = element.center ?? element;
  if (!name || tags.amenity !== "cafe" || !Number.isFinite(lat) || !Number.isFinite(lng) ||
      Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;

  const address = ["addr:housenumber", "addr:street"].map(key => clean(tags[key])).filter(Boolean).join(" ");
  const website = tags.website || tags["contact:website"];
  const features = [];
  if (tags["coffee:pour_over"] === "yes") features.push("Pour-over");
  if (tags["coffee:roasting"] === "on_site" || tags.roast_coffee === "yes") features.push("Roasts on-site");
  if (tags["coffee:single_origin"] === "yes") features.push("Single origin");
  if (tags["drink:espresso"] === "yes") features.push("Espresso");
  if (tags.food === "yes") features.push("Food");
  return {
    id: `osm-${type}-${id}`, name, lat, lng, address, city: clean(tags["addr:city"]),
    state: clean(tags["addr:state"]), neighborhood: clean(tags["addr:neighbourhood"] || tags["addr:suburb"]),
    tags: features, source: `https://www.openstreetmap.org/${type}/${id}`,
    website: validLink(website) ? website : null, osm: { type, id, lat, lon: lng, tags },
  };
}

function samePlace(a, b) {
  if (a.id === b.id) return true;
  if (distance(a, b) > 0.08) return false;
  const key = text => normalize(text).replace(/[^\p{L}\d]/gu, "");
  return key(a.name) === key(b.name) ||
    (a.address && key(a.address) === key(b.address));
}

export function collectListings(data, point, guide) {
  if (!Array.isArray(data?.elements) || data.remark) throw new Error("Incomplete response from Overpass");
  const listings = [];
  for (const entry of data.elements) {
    const cafe = mapListing(entry);
    if (!cafe || distance(point, cafe) > radiusMiles) continue;
    if (guide.some(other => samePlace(cafe, other)) || listings.some(other => samePlace(cafe, other))) continue;
    listings.push(cafe);
  }
  return listings;
}
