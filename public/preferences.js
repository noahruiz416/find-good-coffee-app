import { tagIcons } from "./directory.js";
import { mapListing } from "./discovery.js";

// Keep the original storage keys and formats. A malformed setting must not
// prevent unrelated preferences from loading, even if storage itself is blocked.
export function preferences(notify, storage = () => window.localStorage) {
  function read(key, fallback, decode) {
    try {
      const value = storage().getItem("good-grounds." + key);
      return value === null ? fallback : decode(value);
    } catch {
      notify("Some settings could not be loaded in this browser.");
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
      notify("Browser storage unavailable. Changes may only last until reload.");
      return false;
    }
  }

  return {
    load(cities, defaultCity) {
      const saved = new Set(list("saved").filter(id => typeof id === "string"));
      return {
        saved,
        exploreCity: read("city", defaultCity, city => cities.includes(city) ? city : defaultCity),
        community: list("community").map(mapListing).filter(cafe => cafe && saved.has(cafe.id)),
        tastes: new Set(list("tastes").filter(tag => typeof tag === "string" && Object.hasOwn(tagIcons, tag))),
      };
    },
    saveCity: city => write("city", city),
    saveTastes: tags => write("tastes", JSON.stringify([...tags])),
    saveBookmarks(saved, community) {
      // Keep IDs even when a directory update temporarily omits a café.
      const snapshots = community.filter(cafe => saved.has(cafe.id)).map(cafe => cafe.osm);
      return write("community", JSON.stringify(snapshots)) && write("saved", JSON.stringify([...saved]));
    },
  };
}
