import { allTags } from "./directory.js";
import { mapListing, readJournal } from "./discovery.js";

const savedIds = items => new Set(items.filter(id => typeof id === "string"));
const knownTastes = items => new Set(items.filter(tag => allTags.includes(tag)));
const listings = (items, saved) => items.map(mapListing).filter(cafe => cafe && saved.has(cafe.id));

// The storage form of each setting. A backup file holds the same data.
const encode = {
  saved: saved => [...saved],
  journal: journal => Object.fromEntries(journal),
  // Bookmarked community cafés are not in the directory, so their details are kept.
  community: (community, saved) => community.filter(cafe => cafe.osm && saved.has(cafe.id)).map(cafe => cafe.osm),
  tastes: tastes => [...tastes],
};

function parseList(value) {
  const items = JSON.parse(value);
  if (!Array.isArray(items)) throw new TypeError("Expected a list");
  return items;
}

const decode = {
  saved: value => savedIds(parseList(value)),
  journal: value => readJournal(JSON.parse(value)),
  community: parseList,
  tastes: value => knownTastes(parseList(value)),
};

// Start from what another window stored. A difference between this window's data and the
// value it last read or wrote is a change that could not be stored, so apply that again.
function mergeSets(mine, base, theirs) {
  return new Set([...theirs, ...mine].filter(id => base.has(id) ? theirs.has(id) && mine.has(id) : true));
}

function mergeJournals(mine, base, theirs) {
  const merged = new Map(theirs);
  const text = entry => entry && JSON.stringify([entry.visited, entry.note]);
  for (const id of new Set([...mine.keys(), ...base.keys()])) {
    if (text(mine.get(id)) === text(base.get(id))) continue;
    if (mine.has(id)) merged.set(id, mine.get(id));
    else merged.delete(id);
  }
  return merged;
}

const combine = { saved: mergeSets, journal: mergeJournals, tastes: mergeSets };

export function createBackup({ saved, journal, community, tastes }) {
  return JSON.stringify({
    app: "good-grounds",
    version: 1,
    saved: encode.saved(saved),
    journal: encode.journal(journal),
    community: encode.community(community, saved),
    tastes: encode.tastes(tastes),
  }, null, 2);
}

export class NewerBackup extends Error {}

// Add a backup to the current data. Notes and tastes already on this device are kept.
export function restoreBackup(text, current) {
  const data = JSON.parse(text);
  if (data?.app !== "good-grounds" || !Number.isInteger(data.version) || data.version < 1) {
    throw new TypeError("Unrecognized backup");
  }
  if (data.version > 1) throw new NewerBackup();
  const lists = ["saved", "community", "tastes"];
  if (!lists.every(key => Array.isArray(data[key])) || !data.journal || typeof data.journal !== "object" ||
      Array.isArray(data.journal)) throw new TypeError("Incomplete backup");
  const incoming = savedIds(data.saved);
  const journal = readJournal(data.journal);
  for (const [id, { visited, note }] of current.journal) {
    const old = journal.get(id);
    journal.set(id, { visited: visited || old?.visited || "", note: note || old?.note || "" });
  }
  const known = new Set(current.community.map(cafe => cafe.id));
  return {
    saved: new Set([...current.saved, ...incoming]),
    journal,
    community: [...current.community, ...listings(data.community, incoming).filter(cafe => !known.has(cafe.id))],
    tastes: current.tastes.size ? current.tastes : knownTastes(data.tastes),
  };
}

// Keep the original storage keys and formats. Each setting is read separately, so
// a damaged one cannot prevent the others from loading or cause them to be overwritten.
export function preferences(notify, storage = () => window.localStorage) {
  // What this window last read or wrote, to notice when another window has saved something.
  const known = new Map();

  function read(key, fallback, decode) {
    const name = "good-grounds." + key;
    let value = null;
    try {
      value = storage().getItem(name);
      known.set(key, value);
      return value === null ? fallback : decode(value);
    } catch {
      notify("Some saved data could not be read.");
      try {
        // The next save would replace the damaged value, so keep a copy.
        if (value !== null) storage().setItem(name + ".damaged", value);
      } catch { /* Storage is unavailable. */ }
      return fallback;
    }
  }

  // The value this window last read or wrote, or an empty one.
  function lastKnown(key) {
    try {
      return decode[key](known.get(key));
    } catch {
      return decode[key](key === "journal" ? "{}" : "[]");
    }
  }

  function put(key, value) {
    storage().setItem("good-grounds." + key, value);
    known.set(key, value);
  }

  function write(key, value) {
    try {
      put(key, value);
      return true;
    } catch {
      notify("Browser storage is unavailable. Changes will last until you reload.");
      return false;
    }
  }

  return {
    load(cities, defaultCity) {
      const saved = read("saved", new Set(), decode.saved);
      return {
        saved,
        journal: read("journal", new Map(), decode.journal),
        exploreCity: read("city", defaultCity, city => cities.includes(city) ? city : defaultCity),
        community: listings(read("community", [], decode.community), saved),
        tastes: read("tastes", new Set(), decode.tastes),
      };
    },
    saveCity: city => write("city", city),
    saveTastes: tags => write("tastes", JSON.stringify(encode.tastes(tags))),
    saveJournal: journal => write("journal", JSON.stringify(encode.journal(journal))),
    saveBookmarks(saved, community) {
      // Keep IDs even when a directory update temporarily omits a café.
      return write("community", JSON.stringify(encode.community(community, saved))) &&
        write("saved", JSON.stringify(encode.saved(saved)));
    },
    // Store a restored backup in full or leave storage as it was. A backup that only
    // partly fits would also stop later notes from being saved.
    saveAll({ saved, journal, community, tastes }) {
      const values = Object.entries({
        journal: encode.journal(journal),
        community: encode.community(community, saved),
        saved: encode.saved(saved),
        tastes: encode.tastes(tastes),
      });
      const previous = [];
      try {
        for (const [key, value] of values) {
          const before = storage().getItem("good-grounds." + key);
          put(key, JSON.stringify(value));
          previous.push([key, before]);
        }
        return true;
      } catch {
        // Undo the last write first, so that there is always room for the smaller values.
        for (const [key, before] of previous.reverse()) {
          // If this fails too, merge adds the restored items that stayed in storage.
          known.set(key, before);
          try {
            if (before === null) storage().removeItem("good-grounds." + key);
            else storage().setItem("good-grounds." + key, before);
          } catch { /* The restored value also contains everything that was here before. */ }
        }
        return false;
      }
    },
    // Another window can save while this one is open. Return this window's data with those
    // changes, or null if there are none. A deleted or damaged item is ignored, because the
    // app never deletes one and this window may hold the last copy.
    merge(current) {
      const merged = { ...current };
      let changed = false;
      for (const key of Object.keys(decode)) {
        try {
          const value = storage().getItem("good-grounds." + key);
          if (value === null || value === known.get(key)) continue;
          const theirs = decode[key](value);
          if (combine[key]) merged[key] = combine[key](current[key], lastKnown(key), theirs);
          known.set(key, value);
          changed = true;
        } catch { /* Keep what this window has. */ }
      }
      if (!changed) return null;
      const stored = listings(lastKnown("community"), merged.saved);
      const ids = new Set(stored.map(cafe => cafe.id));
      merged.community = [...stored, ...current.community.filter(cafe => !ids.has(cafe.id))];
      return merged;
    },
  };
}
