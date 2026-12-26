import { allTags } from "./directory.js";
import { mapListing, readJournal } from "./discovery.js";

// Keep the original storage keys and formats. Each setting is read separately, so
// a damaged one cannot prevent the others from loading or cause them to be overwritten.
export function preferences(notify, storage = () => window.localStorage) {
  function read(key, fallback, decode) {
    const name = "good-grounds." + key;
    let value = null;
    try {
      value = storage().getItem(name);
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

  function list(key) {
    return read(key, [], value => {
      const items = JSON.parse(value);
      if (!Array.isArray(items)) throw new TypeError("Expected a list");
      return items;
    });
  }

  function write(key, value) {
    try {
      storage().setItem("good-grounds." + key, value);
      return true;
    } catch {
      notify("Browser storage is unavailable. Changes will last until you reload.");
      return false;
    }
  }

  return {
    load(cities, defaultCity) {
      const saved = new Set(list("saved").filter(id => typeof id === "string"));
      return {
        saved,
        journal: read("journal", new Map(), value => readJournal(JSON.parse(value))),
        exploreCity: read("city", defaultCity, city => cities.includes(city) ? city : defaultCity),
        community: list("community").map(mapListing).filter(cafe => cafe && saved.has(cafe.id)),
        tastes: new Set(list("tastes").filter(tag => allTags.includes(tag))),
      };
    },
    saveCity: city => write("city", city),
    saveTastes: tags => write("tastes", JSON.stringify([...tags])),
    saveJournal: journal => write("journal", JSON.stringify(Object.fromEntries(journal))),
    saveBookmarks(saved, community) {
      // Keep IDs even when a directory update temporarily omits a café.
      const snapshots = community.filter(cafe => saved.has(cafe.id)).map(cafe => cafe.osm);
      return write("community", JSON.stringify(snapshots)) && write("saved", JSON.stringify([...saved]));
    },
  };
}
