import test from "node:test";
import assert from "node:assert/strict";
import { createBackup, preferences, restoreBackup } from "../public/preferences.js";

function profile(values = {}) {
  const warnings = [];
  const storage = {
    getItem: key => values[key] ?? null,
    setItem: (key, value) => { values[key] = value; },
  };
  return { settings: preferences(message => warnings.push(message), () => storage), warnings, values };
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

test("notes survive a reload, and a damaged bookmark list is copied before it can be replaced", () => {
  const { settings, warnings, values } = profile({ "good-grounds.saved": "[broken" });
  settings.saveJournal(new Map([["heart-burnside", { visited: "2026-12-20", note: "Order the Ethiopia" }]]));
  const state = settings.load([], "Davis");
  assert.equal(state.journal.get("heart-burnside").note, "Order the Ethiopia");
  assert.equal(state.saved.size, 0);
  assert.equal(values["good-grounds.saved.damaged"], "[broken");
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

const empty = () => ({ saved: new Set(), journal: new Map(), community: [], tastes: new Set() });
const osm = { type: "node", id: 1, tags: { amenity: "cafe", name: "Test" }, lat: 38, lon: -121 };

test("a backup restores bookmarks, notes, community cafés and tastes on a new device", () => {
  const original = {
    saved: new Set(["heart-burnside", "osm-node-1", "temporarily-absent"]),
    journal: new Map([["heart-burnside", { visited: "2026-12-20", note: "Order the Ethiopia" }]]),
    community: [{ id: "osm-node-1", osm }, { id: "osm-node-2", osm: { ...osm, id: 2 } }],
    tastes: new Set(["Decaf"]),
  };
  const restored = restoreBackup(createBackup(original), empty());
  assert.deepEqual(restored.saved, original.saved);
  assert.deepEqual(restored.journal, original.journal);
  assert.deepEqual(restored.community.map(cafe => cafe.id), ["osm-node-1"]);
  assert.deepEqual(restored.tastes, original.tastes);
});

test("restoring a backup never replaces what is already on the device", () => {
  const backup = createBackup({
    ...empty(), saved: new Set(["a", "b"]), tastes: new Set(["Food"]),
    journal: new Map([["a", { visited: "", note: "Old" }], ["b", { visited: "", note: "Added" }], ["c", { visited: "2026-12-01", note: "Kept" }]]),
  });
  const current = { ...empty(), saved: new Set(["a", "c"]), journal: new Map([["a", { visited: "", note: "New" }], ["c", { visited: "2026-12-20", note: "" }]]), tastes: new Set(["Decaf"]) };
  const restored = restoreBackup(backup, current);
  assert.deepEqual([...restored.saved], ["a", "c", "b"]);
  assert.equal(restored.journal.get("a").note, "New");
  assert.equal(restored.journal.get("b").note, "Added");
  assert.deepEqual(restored.journal.get("c"), { visited: "2026-12-20", note: "Kept" });
  assert.deepEqual([...restored.tastes], ["Decaf"]);
  assert.equal(current.saved.size, 2);
});

test("files that are not backups are rejected", () => {
  for (const text of ["", "[]", "null", '{"app":"other"}', '{"app":"good-grounds","version":2}', '{"app":"good-grounds","version":1,"saved":"x"}']) {
    assert.throws(() => restoreBackup(text, empty()), text);
  }
});

test("a window notices what another window saved, but not its own changes or deleted data", () => {
  const { settings, values } = profile();
  const other = profile(values).settings;
  settings.load([], "");
  assert.equal(settings.changedElsewhere(), false);
  settings.saveBookmarks(new Set(["a"]), []);
  assert.equal(settings.changedElsewhere(), false);
  other.saveJournal(new Map([["b", { visited: "", note: "From the other window" }]]));
  assert.equal(settings.changedElsewhere(), true);
  assert.equal(settings.load([], "").journal.get("b").note, "From the other window");
  assert.equal(settings.changedElsewhere(), false);
  for (const key of Object.keys(values)) delete values[key];
  assert.equal(settings.changedElsewhere(), false);
});

test("blocked browser storage leaves the guide usable", () => {
  const settings = preferences(() => {}, () => { throw new Error("disabled"); });
  assert.equal(settings.load([], "Davis").exploreCity, "Davis");
  assert.equal(settings.saveBookmarks(new Set(), []), false);
});
