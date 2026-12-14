import test from "node:test";
import assert from "node:assert/strict";
import { preferences } from "../public/preferences.js";

function profile(values = {}) {
  const warnings = [];
  const storage = {
    getItem: key => values[key] ?? null,
    setItem: (key, value) => { values[key] = value; },
  };
  return { settings: preferences(message => warnings.push(message), () => storage), warnings };
}

test("a broken community snapshot does not hide other settings", () => {
  const { settings, warnings } = profile({
    "good-grounds.community": "{",
    "good-grounds.saved": '["temporarily-absent"]',
    "good-grounds.tastes": '["Decaf","retired"]',
    "good-grounds.city": "",
  });
  const state = settings.load(["", "Davis"], "Davis");
  assert.equal(state.exploreCity, "");
  assert.deepEqual(state.community, []);
  assert.deepEqual([...state.saved], ["temporarily-absent"]);
  assert.deepEqual([...state.tastes], ["Decaf"]);
  assert.equal(warnings.length, 1);
});

test("only bookmarked community snapshots persist across reloads", () => {
  const { settings } = profile();
  const osm = { type: "node", id: 1, tags: { amenity: "cafe", name: "Test" }, lat: 38, lon: -121 };
  settings.saveCity("Old city");
  settings.saveTastes(new Set(["Food"]));
  settings.saveBookmarks(new Set(["osm-node-1"]), [{ id: "osm-node-1", osm }]);
  const state = settings.load(["Davis"], "Davis");
  assert.equal(state.exploreCity, "Davis");
  assert.equal(state.community[0].name, "Test");
  assert.ok(state.tastes.has("Food"));
  settings.saveBookmarks(new Set(), state.community);
  assert.deepEqual(settings.load([], "").community, []);
});

test("blocked browser storage leaves the guide usable", () => {
  const settings = preferences(() => {}, () => { throw new Error("disabled"); });
  assert.equal(settings.load([], "Davis").exploreCity, "Davis");
  assert.equal(settings.saveBookmarks(new Set(), []), false);
});
