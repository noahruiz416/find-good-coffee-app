import { localAsset } from "./assets.js";
import { icon } from "./icons.js";
import { createMap, cityForArea, covers, inBayArea, inCalifornia } from "./map.js";
import { checkDirectory, isSignal, reviewReason, sources, tagIcons } from "./directory.js";
import { collectListings, mapListing, normalize, radiusMiles, searchCafes, searchOpenStreetMap } from "./discovery.js";

const byId = id => document.getElementById(id);
const search = byId("search");
const sort = byId("sort");
const panel = byId("panel");
const cards = byId("cards");
const activeFilters = byId("active-filters");
const mapToggle = byId("view-toggle");
const quickFilters = document.querySelectorAll(".quick-filter");
const regions = new Map([
  ["California", inCalifornia],
  ["Bay Area", inBayArea],
]);
const smallScreen = matchMedia("(max-width: 620px)");
const storageKey = "good-grounds.saved";
const cityKey = "good-grounds.city";
const pageSize = 12;
const html = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

let cafes = [];
let community = [];
let position;
let locationRequest = 0;
let onlineStatus = "";
let page = 0;
let tastes = new Set();
let signalsOnly = false;
let cities;
let exploreCity;
let city;
let savedOnly = false;
let filters = new Set();
let saved = new Set();
let showMap = matchMedia("(min-width: 800px)").matches;
let toastTimer;

const allCafes = () => [...cafes, ...community];
const bookmarks = () => allCafes().filter(cafe => saved.has(cafe.id));

for (const el of document.querySelectorAll("[data-icon]")) {
  el.innerHTML = icon(el.dataset.icon);
}

const map = createMap(byId("map-canvas"), { onSelect: showCafe });

function notify(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
}

function openPanel(title, content) {
  byId("dialog-content").innerHTML = `
    <header><h2 id="dialog-title">${title}</h2>
      <button class="icon-button" aria-label="Close" autofocus>${icon("x")}</button>
    </header>${content}`;
  panel.querySelector("header button").onclick = () => panel.close();
  panel.showModal();
  panel.scrollTop = 0;
}

panel.onclick = event => {
  if (event.target === panel) panel.close();
};

function saveButton(cafe) {
  const active = saved.has(cafe.id);
  return `<button class="icon-button bookmark" aria-label="Save ${html(cafe.name)}"
    aria-pressed="${active}" data-save="${cafe.id}">${icon("bookmark", active)}</button>`;
}

function toggle(set, value) {
  if (!set.delete(value)) set.add(value);
}

function toggleSaved(id) {
  panel.close();
  toggle(saved, id);

  try {
    localStorage.setItem("good-grounds.community", JSON.stringify(bookmarks().filter(c => c.osm).map(c => c.osm)));
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
    notify(saved.has(id) ? "Saved to your guide" : "Removed from saved cafés");
  } catch {
    notify("Browser storage unavailable. Changes only last until reload.");
  }
  const index = [...cards.children].findIndex(card => card.dataset.id === id);
  render(page);
  // For you can reorder matches as a result of saving this café.
  const next = cards.querySelector(`[data-id="${id}"]`) ?? cards.children[Math.min(index, cards.children.length - 1)];
  const target = next?.querySelector(".bookmark") ?? byId("results-title");
  target.focus();
}

function tags(cafe) {
  return `<div class="tags">${cafe.tags.map(tag =>
    `<span class="${isSignal(tag) ? "signal" : ""}">${icon(tagIcons[tag])}${tag}</span>`).join("")}</div>`;
}

function sourceNotes(cafe) {
  const links = sources(cafe);
  const date = new Date(cafe.checkedOn).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });
  const reason = reviewReason(cafe);
  return `<details class="source">
    <summary>${links.length} ${links.length === 1 ? "source" : "sources"} · <time datetime="${cafe.checkedOn}">${date}</time>
      ${reason ? `<strong> · ${reason}</strong>` : ""}
    </summary>
    ${links.map(url => `<a href="${html(url)}" target="_blank" rel="noopener">
      ${html(url.slice("https://".length))} ${icon("external")}</a>`).join("")}
  </details>`;
}

function showCafe(id) {
  const cafe = allCafes().find(place => place.id === id);
  map.select(id);
  const address = [cafe.address, cafe.city, cafe.state].filter(Boolean).join(", ");
  const destination = cafe.osm ? `${cafe.lat},${cafe.lng}` : address;
  openPanel(html(cafe.name), `
    <p class="location">${icon("pin")}${html(address || "See map for location")}</p>
    ${tags(cafe)}
    <h3>${cafe.tags.some(isSignal) ? "Why it stands out" : "About this stop"}</h3>
    ${cafe.osm ? `
      <p>${communityNote(cafe)} Check the menu and ask about the beans before visiting.</p>
      <p class="source"><a href="${cafe.source}" target="_blank" rel="noopener">View listing · © OpenStreetMap contributors ${icon("external")}</a></p>
    ` : `
      <p>${html(cafe.description)}</p>
      <div class="tip">
        <h3>${icon("cup")}What to try</h3>
        ${cafe.highlights.map(text => `<p>${html(text)}</p>`).join("")}
      </div>
      ${sourceNotes(cafe)}
    `}
    <div class="actions">
      ${saveButton(cafe)}
      ${cafe.website ? `<a class="control" href="${html(cafe.website)}" target="_blank" rel="noopener noreferrer">Website ${icon("external")}</a>` : ""}
      <a class="control primary" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}" target="_blank" rel="noopener">${icon("directions")}Directions</a>
    </div>`);
}

function communityNote(cafe) {
  const signals = cafe.tags.filter(isSignal);
  return signals.length
    ? `Community listing. OpenStreetMap reports ${signals.join(" and ").toLowerCase()}.`
    : "Community listing. Specialty coffee details are unconfirmed.";
}

function cityLabel(name) {
  if (name === "nearby") return "Near me";
  if (regions.has(name)) return name === "California" ? name : name + ", CA";
  if (!name) return "All cities";
  return `${name}, ${cafes.find(cafe => cafe.city === name).state}`;
}

function selectCity(name) {
  cancelLocationRequest();
  city = name;
  if (savedOnly) return;
  exploreCity = name;
  try {
    localStorage.setItem(cityKey, name);
  } catch {
    notify("Your city selection will last until reload.");
  }
}

function chooseCity() {
  openPanel("Choose a city or region", `
    <input id="city-search" type="search" aria-label="Find a city or region" placeholder="Find a city or region" autocomplete="off">
    <p id="city-empty" role="status" hidden>No matching cities or regions.</p>` + cities.map(name => `
    <button class="option" data-city="${html(name)}" aria-pressed="${city === name}">
      ${icon("pin")}${html(cityLabel(name))} ${city === name ? icon("check") : ""}
    </button>`).join(""));
  const options = panel.querySelectorAll("[data-city]");
  const field = byId("city-search");
  field.focus();
  field.oninput = () => {
    const query = normalize(field.value.trim());
    for (const option of options) option.hidden = !normalize(option.textContent).includes(query);
    byId("city-empty").hidden = !!panel.querySelector("[data-city]:not([hidden])");
  };
  field.onkeydown = event => {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    const visible = panel.querySelectorAll("[data-city]:not([hidden])");
    if (visible.length === 1) visible[0].click();
  };
  for (const option of options) {
    option.onclick = () => {
      selectCity(option.dataset.city);
      panel.close();
      clearFilters();
    };
  }
}

function chooseTags(personal = false) {
  const selected = personal ? tastes : filters;
  const help = personal
    ? "Pick what you like. We’ll show matches first, then cafés like the ones you’ve saved. Your choices stay in this browser."
    : "Show cafés with all selected options. Green tags highlight specialty coffee practices.";
  openPanel(personal ? "My taste" : "Filter cafés", `
    <form>
      <p>${help}</p>
      ${personal ? "" : `<label class="option">${icon("bean")}Specialty signals only
        <input type="checkbox" name="signals" ${signalsOnly ? "checked" : ""}></label>`}
      <div class="options">
        ${Object.entries(tagIcons).map(([tag, glyph]) => `
          <label class="option ${isSignal(tag) ? "signal" : ""}">${icon(glyph)}${tag}
            <input type="checkbox" name="tag" value="${tag}" ${selected.has(tag) ? "checked" : ""}>
          </label>`).join("")}
      </div>
      <div class="actions">
        <button type="button" class="text-button">Clear all</button>
        <button class="control primary">${personal ? "Save taste" : "Apply filters"}</button>
      </div>
    </form>`);
  const form = panel.querySelector("form");
  form.querySelector("button").onclick = () => {
    for (const input of form.querySelectorAll("input")) input.checked = false;
  };
  form.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(form);
    const tags = new Set(data.getAll("tag"));
    if (personal) {
      tastes = tags;
      sort.value = tastes.size ? "personal" : "guide";
      try {
        localStorage.setItem("good-grounds.tastes", JSON.stringify([...tastes]));
      } catch {
        notify("Your taste settings will last until reload.");
      }
    } else {
      filters = tags;
      signalsOnly = data.has("signals");
    }
    panel.close();
    render();
  };
}

function renderFilters() {
  const labels = [...filters];
  if (signalsOnly) labels.push("Specialty signals only");
  activeFilters.hidden = !labels.length;
  activeFilters.innerHTML = labels.map(label => `
    <button class="filter-chip" aria-label="Remove ${label}" data-remove="${label}">
      ${label} ${icon("x")}
    </button>`).join("") + (labels.length > 1 ? '<button id="clear-filters" class="text-button">Clear filters</button>' : "");
  updateCount("filter-count", labels.length);
  for (const button of quickFilters) {
    button.setAttribute("aria-pressed", filters.has(button.dataset.tag));
  }
}

function removeFilter(button) {
  const index = [...activeFilters.children].indexOf(button);
  if (button.id === "clear-filters") {
    filters.clear();
    signalsOnly = false;
  } else if (!filters.delete(button.dataset.remove)) {
    signalsOnly = false;
  }
  render();
  const chips = activeFilters.querySelectorAll(".filter-chip");
  (chips[index] ?? chips[chips.length - 1] ?? byId("filter-button")).focus();
}

function clearFilters() {
  search.value = "";
  filters.clear();
  signalsOnly = false;
  render();
}

function cancelLocationRequest() {
  locationRequest++;
  byId("near-me").disabled = false;
  if (!position && sort.value === "distance") sort.value = "guide";
}

function locate(nearby) {
  const request = ++locationRequest;
  const button = byId("near-me");
  button.disabled = true;
  function unavailable() {
    if (request !== locationRequest) return;
    button.disabled = false;
    if (sort.value === "distance") sort.value = "guide";
    notify("Location unavailable. Allow location access or choose a city.");
    render();
  }
  if (!navigator.geolocation) return unavailable();
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    if (request !== locationRequest) return;
    button.disabled = false;
    position = { lat: coords.latitude, lng: coords.longitude };
    if (nearby) {
      city = exploreCity = "nearby";
      onlineStatus = "";
      community = community.filter(c => saved.has(c.id));
      sort.value = "personal";
      clearFilters();
      byId("directory").scrollIntoView();
    } else render();
  }, unavailable, { timeout: 8000 });
}

async function loadNearby() {
  const center = position;
  onlineStatus = "Searching OpenStreetMap…";
  byId("online").disabled = true;
  render();
  try {
    const data = await searchOpenStreetMap(center);
    if (position !== center) return;
    const added = collectListings(data, center, cafes);
    const freshIds = new Set(added.map(c => c.id));
    community = [...community.filter(c => saved.has(c.id) && !freshIds.has(c.id)), ...added];
    onlineStatus = added.length ? "Includes community listings." : "No additional community cafés found.";
  } catch {
    if (position === center) onlineStatus = "Online search unavailable. Showing local results.";
  } finally {
    byId("online").disabled = false;
    if (city === "nearby" && position === center) render(page);
  }
}

function results(savedCafes) {
  const directory = savedOnly ? savedCafes : city === "nearby" ? allCafes() : cafes;
  return searchCafes(directory, {
    city, region: regions.get(city), query: search.value, filters, signalsOnly,
    sort: sort.value, position, tastes, bookmarks: savedCafes,
  });
}

function card(cafe, index) {
  const place = cafe.osm ? [cafe.address, cafe.city] : [cafe.neighborhood, city === cafe.city ? cafe.address : cafe.city];
  if (cafe.miles != null) place.push(`${cafe.miles.toFixed(1)} mi`);
  const match = cafe.matches?.length ? "Your taste · " + cafe.matches.join(", ") :
    cafe.similar?.length ? "Like your saved cafés · " + cafe.similar.join(", ") : "";
  return `<article data-id="${cafe.id}">
    <span class="number">${index + 1}</span>
    <div>
      <h3><button class="details" aria-haspopup="dialog">${html(cafe.name)}</button></h3>
      <p class="location">${html(place.filter(Boolean).join(" · "))}</p>
      ${match ? `<p class="reason">${icon("check")}${match}</p>` : ""}
      <p class="description">${cafe.osm ? communityNote(cafe) : html(cafe.description)}</p>
      ${tags(cafe)}
    </div>
    ${saveButton(cafe)}
  </article>`;
}

function emptyState(savedCount) {
  if (savedOnly && !savedCount) {
    return `<div class="empty">${icon("bookmark")}<h3>No saved cafés yet</h3>
      <p>Use the bookmark on a café to keep it here.</p>
      <a href="#explore" class="text-button">Explore cafés</a></div>`;
  }
  if (city === "nearby" && !search.value && !filters.size && !signalsOnly) {
    return `<div class="empty">${icon("locate")}<h3>No guide cafés within ${radiusMiles} miles</h3>
      <p>${onlineStatus ? "Choose a city to browse the guide." : "Try the online search above or choose a city from the guide."}</p></div>`;
  }
  return `<div class="empty">${icon("search")}<h3>No cafés found</h3>
    ${city && !savedOnly ? '<button class="text-button" id="search-all">Search all cities</button>' : ""}
    <button class="text-button" id="reset">${savedOnly ? "Show all saved cafés" : "Clear search and filters"}</button></div>`;
}

function updateCount(id, count) {
  const badge = byId(id);
  badge.textContent = count;
  badge.hidden = !count;
}

function render(requestedPage = 0) {
  const savedCafes = bookmarks();
  const matches = results(savedCafes);
  page = Math.max(0, Math.min(requestedPage, Math.ceil(matches.length / pageSize) - 1));
  const start = page * pageSize;
  const places = matches.slice(start, start + pageSize);
  byId("pages").hidden = matches.length <= pageSize;
  byId("previous").disabled = page === 0;
  byId("next").disabled = start + pageSize >= matches.length;
  byId("range").textContent = `${start + 1}–${start + places.length} of ${matches.length}`;
  const label = cityLabel(city);
  byId("city-label").textContent = byId("map-caption").textContent = label;
  const nearby = city === "nearby";
  byId("nearby").hidden = !nearby;
  byId("nearby-status").textContent = `Within ${radiusMiles} miles. ${onlineStatus}`;
  byId("results-title").textContent = savedOnly ? "Saved cafés" : nearby ? "Nearby cafés" : city ? `${city} cafés` : "All cafés";
  byId("result-count").textContent = matches.length;
  updateCount("nav-count", savedCafes.length);
  updateCount("taste-count", tastes.size);
  renderFilters();
  const note = byId("match-note");
  const personal = sort.value === "personal";
  const credit = places.some(c => c.osm);
  const regional = regions.has(city) || (!city && !savedOnly);
  note.hidden = !personal && !credit && !regional;
  const order = tastes.size || savedCafes.length ? "Taste, saved cafés and specialty signals" : "Specialty signals";
  note.innerHTML = (regional ? "Choose a city to see its street map. " : "") +
    (personal ? `<button class="text-button" id="edit-taste">Edit taste</button> · ${order} first${position ? ", then distance" : ""}. ` : "") +
    (credit ? '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>' : "");
  const mapCity = nearby ? cityForArea(position) : city;
  const canMap = mapCity && !regional && places.every(cafe => covers(mapCity, cafe));
  mapToggle.hidden = !canMap;
  mapToggle.setAttribute("aria-pressed", showMap);
  byId("map-panel").hidden = !showMap || !canMap;
  if (canMap) map.setPlaces(places, mapCity, nearby ? position : null);
  cards.innerHTML = places.length ? places.map(card).join("") : emptyState(savedCafes.length);
}

function showPage(number) {
  render(number);
  byId("results-title").focus({ preventScroll: true });
  byId("directory").scrollIntoView();
}

function navigate() {
  cancelLocationRequest();
  savedOnly = location.hash === "#saved";
  city = savedOnly ? "" : exploreCity;
  document.querySelector(".intro").hidden = savedOnly;
  byId("nav-explore").setAttribute("aria-current", savedOnly ? "false" : "page");
  byId("nav-saved").setAttribute("aria-current", savedOnly ? "page" : "false");
  clearFilters();
  if (location.hash !== "#directory") window.scrollTo(0, 0);
}

function compactLabels() {
  search.placeholder = smallScreen.matches ? "Search" : search.getAttribute("aria-label");
  byId("view-label").textContent = smallScreen.matches ? "Map" : mapToggle.getAttribute("aria-label");
}

function start() {
  cities = [...new Set(cafes.map(cafe => cafe.city))].sort();
  cities.unshift("", ...[...regions.keys()].filter(name => cafes.some(regions.get(name))));
  try {
    const lastCity = localStorage.getItem(cityKey);
    if (cities.includes(lastCity)) exploreCity = lastCity;
    // Keep bookmarks even if a directory update temporarily omits a café.
    saved = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
    community = JSON.parse(localStorage.getItem("good-grounds.community") || "[]")
      .map(mapListing).filter(cafe => cafe && saved.has(cafe.id));
    tastes = new Set(JSON.parse(localStorage.getItem("good-grounds.tastes") || "[]")
      .filter(tag => Object.hasOwn(tagIcons, tag)));
    if (tastes.size) sort.value = "personal";
  } catch {
    notify("Couldn’t read saved cafés in this browser.");
  }

  byId("guide-button").onclick = () => openPanel("Guide notes", `
    <p>Choose All cities to search the whole guide. Combine places, flavors and brewing methods, like “pandan San Jose” or “Sacramento pour over”. Pick one city to see the map. The guide remembers your last city or region on this device.</p>
    ${byId("guide-assets") ? "" : '<p><a class="text-button" href="./docs/index.html">How we find cafés and build the guide →</a></p>'}
    <h3>What counts as specialty?</h3>
    <p>Green tags highlight practices such as sourcing from producers, offering single origins or roasting on site. These clues come from guide notes or community listings. They don’t certify quality. Star ratings play no part.</p>
    <h3>Before you go</h3>
    <p>Open Sources on a café to see its references and the date recorded in the guide. Check the café’s website for today’s hours and offerings. “Nearest first” uses straight-line distance from your location.</p>
    <h3>Take the guide with you</h3>
    <p>Bookmarks stay in this browser. Once the guide finishes downloading, you can browse the maps and directory offline. Websites and directions need a connection.</p>`);
  byId("city-button").onclick = chooseCity;
  byId("filter-button").onclick = () => chooseTags(false);
  byId("taste").onclick = () => chooseTags(true);
  byId("near-me").onclick = () => locate(true);
  byId("online").onclick = loadNearby;
  byId("previous").onclick = () => showPage(page - 1);
  byId("next").onclick = () => showPage(page + 1);
  activeFilters.onclick = event => {
    const button = event.target.closest("button");
    if (button) removeFilter(button);
  };
  for (const button of quickFilters) {
    button.onclick = () => {
      toggle(filters, button.dataset.tag);
      render();
    };
  }
  mapToggle.onclick = () => {
    showMap = !showMap;
    render(page);
  };
  search.oninput = () => render();
  sort.onchange = () => sort.value === "distance" && !position ? locate(false) : render();
  document.querySelector(".skip-link").onclick = event => {
    event.preventDefault();
    byId("directory").focus();
    byId("directory").scrollIntoView();
  };
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.save) toggleSaved(button.dataset.save);
    if (button.matches(".details")) showCafe(button.closest("article").dataset.id);
    if (button.id === "edit-taste") chooseTags(true);
    if (button.id === "search-all") {
      selectCity("");
      showPage(0);
    }
    if (button.id === "reset") {
      navigate();
      search.focus();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "/" && !panel.open && event.target !== search && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      search.focus();
    }
  });
  window.addEventListener("hashchange", navigate);
  smallScreen.onchange = compactLabels;
  compactLabels();
  navigate();
}

try {
  const response = await fetch(localAsset("./data/cafes.json"));
  if (!response.ok) throw new Error("Could not load café directory");
  const directory = checkDirectory(await response.json());
  cafes = directory.cafes;
  if (directory.errors.length) {
    console.warn(directory.errors.join("\n"));
    if (!cafes.length) throw new Error("No usable café entries");
    byId("data-warning").hidden = false;
  }
  exploreCity = cafes[0].city;
  start();
} catch (error) {
  console.error(error);
  cards.innerHTML = '<p class="empty">Couldn’t open the guide. <a href="./">Try again</a></p>';
}
