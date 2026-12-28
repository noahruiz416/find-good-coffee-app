import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { isSignal } from "../public/js/directory.js";
import { cityForArea } from "../public/js/geography.js";
import { collectListings, distance, mapListing, recommend, searchCafes, searchOpenStreetMap } from "../public/js/discovery.js";

const cafes = JSON.parse(readFileSync(new URL("../public/data/cafes.json", import.meta.url)));
const [heart, coava, proud] = cafes;
const point = { lat: heart.lat, lng: heart.lng };
const node = {
  id: 17, type: "node", lat: point.lat + 0.002, lon: point.lng,
  tags: { name: "Example café", amenity: "cafe", "coffee:pour_over": "yes" },
};

test("all search terms must match across fields, independent of order, accents and punctuation", () => {
  const cafe = {
    ...coava, name: "Sam’s Café & Bakery", address: "2200 K St", neighborhood: "Midtown",
    description: "Rotating Ethiopian coffees", highlights: ["Try a natural process."],
  };
  for (const query of [
    "  midtown   SAM'S cafe ", "bakery portland, 2200", "K st", "café and bakery",
    "pour over Ethiopian", "natural pour-over", "Pourover, single-origin", "single origin sams",
  ]) {
    assert.deepEqual(searchCafes([heart, cafe], { query }), [cafe], query);
  }
  assert.deepEqual(searchCafes([cafe], { query: "natural missing" }), []);
  assert.deepEqual(searchCafes([cafe], { query: " — " }), [cafe]);
});

test("every café can be found by its full name, even if a word is a state code", () => {
  for (const cafe of cafes) {
    assert.ok(searchCafes(cafes, { query: cafe.name }).includes(cafe), cafe.name);
  }
});

test("Co. in a name can be combined with a state filter", () => {
  const shop = { ...heart, name: "Example Coffee Co.", state: "CA" };
  const denver = { ...shop, city: "Denver", state: "CO" };
  const directory = [shop, denver];
  for (const query of ["Example Co CA", "CA co. example"]) {
    assert.deepEqual(searchCafes(directory, { query }), [shop]);
  }
  assert.deepEqual(searchCafes(directory, { query: "co" }), [denver]);
});

test("a state code is case insensitive and a city or region still limits matches", () => {
  const california = { ...heart, city: "Sacramento", state: "CA", description: "Single origin" };
  const directory = [california, heart];
  for (const query of ["or", "OR", "Or espresso", "heart OR"]) {
    assert.deepEqual(searchCafes(directory, { query }), [heart]);
  }
  assert.deepEqual(searchCafes(directory, { city: "Portland", query: "Heart" }), [heart]);
  assert.deepEqual(searchCafes(directory, { region: c => c.state === "CA" }), [california]);
  assert.deepEqual(searchCafes(directory, { city: "", query: "heart" }), directory);
});

test("structured filters require every tag and only use explicit signals on community records", () => {
  const listing = mapListing({ ...node, tags: {
    name: "Pour-over Café", amenity: "cafe", food: "yes", "addr:city": "Portland",
    "addr:neighbourhood": "Kerns", "addr:state": "OR",
  } });
  assert.deepEqual(searchCafes([listing], { query: "kerns cafe" }), [listing]);
  assert.deepEqual(searchCafes([listing], { query: "pour over", signalsOnly: true }), []);
  const filters = new Set(["Pour-over", "Single origin"]);
  assert.deepEqual(searchCafes([listing, proud, coava], { filters }), [coava]);
});

test("ranking, nearest first and alphabetic sorts never mutate the directory", () => {
  const far = { ...proud, lat: point.lat + 1 };
  const directory = [heart, far, coava];
  const nearby = { city: "nearby", position: point };
  assert.deepEqual(searchCafes(directory, { city: "nearby" }), []);
  assert.deepEqual(searchCafes(directory, { sort: "name" }), [coava, heart, far]);
  const nearest = searchCafes(directory, { ...nearby, sort: "distance" });
  assert.deepEqual(nearest.map(c => c.id), [heart.id, coava.id]);
  assert.equal(nearest[0].miles, 0);
  const personal = searchCafes(directory, { ...nearby, sort: "personal", tastes: new Set(["Single origin"]) });
  assert.deepEqual(personal.map(c => c.id), [coava.id, heart.id]);
  assert.deepEqual(personal[0].matches, ["Single origin"]);
  assert.deepEqual(directory, [heart, far, coava]);
  assert.equal("miles" in heart, false);
  assert.equal("matches" in coava, false);
});

test("personal ranking prioritizes choices, then related saves, then specialty and distance", () => {
  const ranked = recommend(cafes, new Set(["Coffee flights"]), [coava]);
  assert.equal(ranked[0].id, proud.id);
  assert.deepEqual(ranked[0].matches, ["Coffee flights"]);
  assert.deepEqual(ranked[0].similar, ["Pour-over"]);
  assert.deepEqual(ranked.find(c => c.id === coava.id).similar, []);
  assert.ok(ranked[1].similar.includes("Single origin"));
  assert.equal(cafes[0], heart);
  const near = recommend([
    { id: "a", tags: ["Food", "Espresso"], miles: 0.1 },
    { ...heart, miles: 0.6 }, { ...coava, miles: 0.3 },
  ], new Set(), []);
  assert.deepEqual(near.map(c => c.id), [coava.id, heart.id, "a"]);
});

test("only explicit coffee evidence qualifies, never stars, name or food", () => {
  const tags = { amenity: "cafe", name: "Best Specialty Coffee", stars: "5", food: "yes" };
  assert.equal(mapListing({ ...node, tags }).tags.some(isSignal), false);
  assert.deepEqual(mapListing(node).tags.filter(isSignal), ["Pour-over"]);
  assert.equal(mapListing({ ...node, tags: { ...tags, website: "invalid" } }).website, null);
});

test("center coordinates, range and duplicates are handled before adding listings", () => {
  const way = { type: "way", id: 2, center: { lat: node.lat + 0.0001, lon: node.lon }, tags: node.tags };
  const duplicate = { ...node, id: 90, lat: point.lat, tags: { ...node.tags, name: heart.name } };
  const elements = [node, node, way, duplicate, { ...node, id: 46, lat: 0 }, null, { ...node, id: -1 }];
  const matches = collectListings({ elements }, point, cafes);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].source, "https://www.openstreetmap.org/node/17");
  assert.equal(mapListing(way).lat, way.center.lat);
  const otherBranch = { ...way, center: { lat: point.lat, lon: point.lng } };
  assert.equal(collectListings({ elements: [node, otherBranch] }, point, cafes).length, 2);
  assert.equal(cityForArea(point), "Portland");
  assert.equal(cityForArea({ lat: 48.858, lng: 2.29 }), undefined);
  assert.ok(Math.abs(distance(point, mapListing(node)) - 0.138) < 0.001);
  assert.throws(() => collectListings({ elements, remark: "timeout" }, point, cafes));
});

test("online query uses rounded coordinates and keeps the exact radius check local", async t => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.hostname, "overpass-api.de");
    const query = url.searchParams.get("data");
    assert.ok(query.includes("45.52,-122.64"));
    assert.ok(!query.includes(String(point.lat)));
    assert.equal(options.credentials, "omit");
    return Response.json({ elements: [node] });
  });
  assert.deepEqual(await searchOpenStreetMap(point), { elements: [node] });
});

test("a failed online search is distinguishable from zero results", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 429 }));
  await assert.rejects(searchOpenStreetMap(point), /429/);
  assert.deepEqual(collectListings({ elements: [] }, point, cafes), []);
});
