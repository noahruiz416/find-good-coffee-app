import test from "node:test";
import assert from "node:assert/strict";
import { applyJournalEdit, readJournal } from "../public/js/journal.js";

test("journal keeps valid visits and notes and drops damaged entries", () => {
  const journal = readJournal({
    heart: { visited: "2026-12-20", note: "Washed Ethiopia" },
    coava: { visited: "2026-99-99", note: "Try the flight" },
    empty: { visited: "", note: "" },
    broken: null,
  });
  assert.deepEqual([...journal], [
    ["heart", { visited: "2026-12-20", note: "Washed Ethiopia" }],
    ["coava", { visited: "", note: "Try the flight" }],
  ]);
  for (const value of [null, [], "text"]) assert.equal(readJournal(value).size, 0);
});

test("editing a note keeps the last complete date and clearing it keeps the bookmark", () => {
  const journal = new Map();
  const saved = new Set();
  applyJournalEdit(journal, saved, "c", { been: true, visited: "2026-02-01", note: "" });
  assert.ok(saved.has("c"));
  applyJournalEdit(journal, saved, "c", { been: true, visited: "", note: "  tea " });
  assert.deepEqual(journal.get("c"), { visited: "2026-02-01", note: "tea" });
  applyJournalEdit(journal, saved, "c", { been: false, visited: "2026-02-01", note: " " });
  assert.equal(journal.size, 0);
  assert.ok(saved.has("c"));
});
