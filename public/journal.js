// Visits and notes stay on this device, keyed by café id. Ignore damaged entries.
export function readJournal(value) {
  const entries = value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : [];
  return new Map(entries.flatMap(([id, entry]) => {
    const visited = /^\d{4}-\d{2}-\d{2}$/.test(entry?.visited) && Number.isFinite(Date.parse(entry.visited)) ? entry.visited : "";
    const note = typeof entry?.note === "string" ? entry.note : "";
    return visited || note ? [[id, { visited, note }]] : [];
  }));
}

export function mergeJournals(mine, base, theirs) {
  const merged = new Map(theirs);
  const text = entry => entry && JSON.stringify([entry.visited, entry.note]);
  for (const id of new Set([...mine.keys(), ...base.keys()])) {
    if (text(mine.get(id)) === text(base.get(id))) continue;
    if (mine.has(id)) merged.set(id, mine.get(id));
    else merged.delete(id);
  }
  return merged;
}

export function today() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

// Clearing a visit and note leaves the bookmark intact.
export function applyJournalEdit(journal, saved, id, { been, visited, note }) {
  const entry = {
    visited: been ? visited || journal.get(id)?.visited || today() : "",
    note: note.trim(),
  };
  if (entry.visited || entry.note) {
    journal.set(id, entry);
    saved.add(id);
  } else journal.delete(id);
}
