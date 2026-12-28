import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { checkDirectory, isSignal, reviewReason, sources } from "../public/js/directory.js";
import { cityForArea, covers, inBayArea, inCalifornia, sheetFor } from "../public/js/geography.js";

const entries = JSON.parse(readFileSync(new URL("../public/data/cafes.json", import.meta.url), "utf8"));
const [first, second] = entries;

test("the bundled directory passes without dropping any entries", () => {
  assert.ok(entries.length > 0);
  assert.deepEqual(checkDirectory(entries), { cafes: entries, errors: [] });
});

test("every guide city has a matching offline street map and label sheet", () => {
  for (const city of new Set(entries.map(cafe => cafe.city))) {
    const { slug, origin, size } = sheetFor(city);
    const read = ext => readFileSync(new URL(`../public/maps/${slug}.${ext}`, import.meta.url), "utf8");
    const sheet = JSON.parse(read("json"));
    assert.deepEqual(sheet.origin, origin, city);
    assert.deepEqual(sheet.size, size, city);
    assert.ok(Array.isArray(sheet.labels), city);
    assert.ok(read("svg").includes(`viewBox="0 0 ${size.join(" ")}"`), city);
  }
});

test("Bay Area browsing includes San Francisco and neighboring cities, excluding Sacramento", () => {
  const region = entries.filter(inBayArea);
  for (const city of ["San Francisco", "Berkeley", "Oakland", "Palo Alto", "San Jose", "Mill Valley"]) {
    assert.ok(region.some(cafe => cafe.city === city), city);
  }
  const midtown = entries.find(cafe => cafe.city === "Sacramento");
  assert.equal(cityForArea(midtown), "Sacramento");
  assert.equal(inBayArea(midtown), false);
  assert.equal(inBayArea({ ...midtown, city: "Oakland" }), false);
  assert.ok(isSignal("Multi-roaster"));
  assert.ok(region.some(cafe => cafe.tags.includes("Multi-roaster")));
});

test("neighboring cities can share a map without changing a café’s city", () => {
  for (const cafe of entries) {
    assert.ok(covers(cityForArea(cafe), cafe), cafe.id);
  }
  const berkeley = entries.find(cafe => cafe.city === "Berkeley");
  assert.ok(covers("Oakland", berkeley));
  assert.equal(covers("Sacramento", berkeley), false);
  assert.equal(covers("Bay Area", berkeley), false);
});

test("all source links are retained in their original order", () => {
  assert.deepEqual(sources({ source: "a", additionalSources: ["b", "c"] }), ["a", "b", "c"]);
  assert.deepEqual(sources({ source: "a" }), ["a"]);
});

test("bad entries are reported and valid neighbors survive", () => {
  for (const bad of [null, { tags: [] }, { tags: ["Unknown"] }, { website: "invalid" },
    { source: "" }, { additionalSources: [second.source] }, { highlights: [" "] },
    { checkedOn: "2026-02-29" }, { state: "XX" }, { lat: second.lng, lng: second.lat },
    { lat: 0, lng: 0 }, { address: "" }, { name: "" }, { id: first.id }]) {
    const result = checkDirectory([first, bad && { ...second, ...bad }]);
    assert.deepEqual(result.cafes, [first]);
    assert.equal(result.errors.length, 1);
    assert.match(result.errors[0], /Row 2/);
  }
});

test("a second id cannot silently duplicate a street address", () => {
  const copy = { ...first, id: "duplicate-location", address: first.address.toUpperCase() + "." };
  const result = checkDirectory([first, copy]);
  assert.deepEqual(result.cafes, [first]);
  assert.match(result.errors[0], /duplicate street address/);
});

test("a missing directory is an error", () => {
  for (const input of [[], null, {}]) assert.equal(checkDirectory(input).errors.length, 1);
});

test("review reminders respect calendar dates in UTC", () => {
  const cafe = { checkedOn: "2026-01-01" };
  assert.match(reviewReason(cafe, Date.parse("2025-12-31")), /future/);
  assert.equal(reviewReason(cafe, Date.parse("2026-03-31T23:59:59Z")), "");
  assert.equal(reviewReason(cafe, Date.parse("2026-04-01")), "Due for review");
});

test("California includes both coastal and inland stops, and recognizes nearby community saves", () => {
  const california = entries.filter(inCalifornia);
  for (const city of ["Redding", "Fresno", "San Francisco", "Los Angeles", "San Diego"]) {
    const cafe = california.find(entry => entry.city === city);
    assert.ok(cafe, city);
    assert.ok(inCalifornia({ lat: cafe.lat, lng: cafe.lng, osm: {} }));
  }
  assert.ok(california.every(cafe => cafe.state === "CA"));
  assert.equal(inCalifornia({ lat: 45.52, lng: -122.67, osm: {} }), false);
});
