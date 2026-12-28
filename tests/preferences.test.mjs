import test from "node:test";
import assert from "node:assert/strict";
import { createBackup, NewerBackup, preferences, restoreBackup } from "../public/js/preferences.js";

function profile(values = {}, capacity = Infinity) {
  const warnings = [];
  const storage = {
    getItem: key => values[key] ?? null,
    setItem: (key, value) => {
      const size = JSON.stringify({ ...values, [key]: value }).length;
      if (size > capacity) throw new Error("full");
      values[key] = value;
    },
    removeItem: key => { delete values[key]; },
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
  for (const text of ["", "[]", "null", '{"app":"other"}', '{"app":"good-grounds","version":1,"saved":"x"}']) {
    assert.throws(() => restoreBackup(text, empty()), text);
  }
  const { journal, ...withoutNotes } = JSON.parse(createBackup(empty()));
  assert.throws(() => restoreBackup(JSON.stringify(withoutNotes), empty()), /Incomplete/);
  assert.throws(() => restoreBackup(JSON.stringify({ ...withoutNotes, journal: ["x"] }), empty()), /Incomplete/);
});

test("a backup from a newer version is told apart from an unrelated file", () => {
  assert.throws(() => restoreBackup('{"app":"good-grounds","version":2}', empty()), NewerBackup);
  assert.throws(() => restoreBackup('{"app":"good-grounds"}', empty()), TypeError);
});

test("a backup that does not fit leaves storage as it was", () => {
  const values = { "good-grounds.journal": '{"a":{"visited":"","note":"Mine"}}', "good-grounds.saved": '["a"]' };
  const original = { ...values };
  const restored = {
    ...empty(), saved: new Set(["a", ...Array.from({ length: 50 }, (_, i) => `added-${i}`)]),
    journal: new Map([["a", { visited: "", note: "Mine" }], ["b", { visited: "", note: "Added" }]]),
  };
  // There is room for the notes, but not for the bookmarks that follow them.
  const { settings } = profile(values, 300);
  const current = settings.load([], "");
  assert.equal(settings.saveAll(restored), false);
  assert.deepEqual(values, original);
  assert.equal(settings.merge(current), null);

  assert.equal(profile(values).settings.saveAll(restored), true);
  assert.equal(JSON.parse(values["good-grounds.saved"]).length, 51);
  assert.equal(JSON.parse(values["good-grounds.journal"]).b.note, "Added");
});

test("a restore that fails at any write keeps what was here, even if undoing it fails too", () => {
  const original = { "good-grounds.journal": '{"a":{"visited":"","note":"Mine"}}', "good-grounds.saved": '["a"]' };
  const added = { saved: new Set(["a", "b"]), community: [], tastes: new Set(["Decaf"]),
    journal: new Map([["a", { visited: "", note: "Mine" }], ["b", { visited: "", note: "Added" }]]) };
  for (const failing of [1, 2, 3, 4]) {
    for (const undoFails of [false, true]) {
      const values = { ...original };
      let writes = 0;
      const settings = preferences(() => {}, () => ({
        getItem: key => values[key] ?? null,
        setItem(key, value) {
          writes++;
          if (writes === failing || undoFails && writes > failing) throw new Error("full");
          values[key] = value;
        },
        removeItem: key => { if (undoFails) throw new Error("blocked"); delete values[key]; },
      }));
      const current = settings.load([], "");
      assert.equal(settings.saveAll(added), false);
      if (!undoFails) assert.deepEqual(values, original);
      const next = settings.merge(current) ?? current;
      assert.ok(next.saved.has("a"));
      assert.equal(next.journal.get("a").note, "Mine");
      assert.equal(JSON.parse(values["good-grounds.journal"]).a.note, "Mine");
    }
  }
});

const note = text => ({ visited: "", note: text });

test("a window takes in what another window saved or deleted, but not cleared or damaged data", () => {
  const { settings, values } = profile({ "good-grounds.saved": '["a","b"]', "good-grounds.journal": '{"a":{"visited":"","note":"Old"}}' });
  const other = profile(values).settings;
  let state = settings.load([], "");
  assert.equal(settings.merge(state), null);
  other.load([], "");
  other.saveJournal(new Map([["b", note("From the other window")]]));
  other.saveBookmarks(new Set(["b", "osm-node-1"]), [{ id: "osm-node-1", osm }]);
  state = settings.merge(state);
  assert.deepEqual([...state.saved], ["b", "osm-node-1"]);
  assert.deepEqual([...state.journal], [["b", note("From the other window")]]);
  assert.deepEqual(state.community.map(cafe => cafe.id), ["osm-node-1"]);
  assert.equal(settings.merge(state), null);

  values["good-grounds.journal"] = "{";
  assert.equal(settings.merge(state), null);
  for (const key of Object.keys(values)) delete values[key];
  assert.equal(settings.merge(state), null);
  other.saveBookmarks(new Set(["c"]), []);
  state = settings.merge(state);
  assert.deepEqual([...state.saved], ["c"]);
  assert.equal(state.journal.get("b").note, "From the other window");
});

test("changes that could not be stored survive a change in another window", () => {
  const values = { "good-grounds.saved": '["a","b"]', "good-grounds.journal": '{"a":{"visited":"","note":"Old"},"b":{"visited":"","note":"Old"}}' };
  const { settings } = profile(values, 10);
  const current = settings.load([], "");
  current.journal.set("c", note("Not stored"));
  current.journal.delete("a");
  current.saved.add("c").delete("a");
  assert.equal(settings.saveJournal(current.journal), false);
  assert.equal(settings.saveBookmarks(current.saved, []), false);

  const other = profile(values).settings;
  other.saveJournal(new Map([["a", note("Old")], ["b", note("New")]]));
  other.saveBookmarks(new Set(["a", "b", "d"]), []);
  // The second change must not drop them either.
  for (const id of ["e", "f"]) {
    const next = settings.merge(current);
    assert.deepEqual(Object.fromEntries(next.journal), { b: note("New"), c: note("Not stored") });
    assert.ok(next.saved.has("c") && next.saved.has("d") && !next.saved.has("a"));
    Object.assign(current, next);
    other.saveBookmarks(new Set(["a", "b", "d", id]), []);
  }
});

test("blocked browser storage leaves the guide usable", () => {
  const settings = preferences(() => {}, () => { throw new Error("disabled"); });
  assert.equal(settings.load([], "Davis").exploreCity, "Davis");
  assert.equal(settings.saveBookmarks(new Set(), []), false);
});
