import { applyJournalEdit, today } from "./journal.js";
import { localAsset } from "./assets.js";
import { icon } from "./icons.js";
import { createMap } from "./map.js";
import { cityForArea, covers, inBayArea, inCalifornia } from "./geography.js";
import { createBackup, NewerBackup, preferences, restoreBackup } from "./preferences.js";
import { allTags, branchLabel, checkDirectory, isSignal, reviewReason, sources } from "./directory.js";
import { collectListings, normalize, radiusMiles, searchCafes, searchOpenStreetMap } from "./discovery.js";

const byId = id => document.getElementById(id);
const search = byId("search");
const sort = byId("sort");
const panel = byId("panel");
const cards = byId("cards");
const mapToggle = byId("view-toggle");
const savedViews = document.querySelectorAll("[data-view]");
const regions = new Map([
  ["California", inCalifornia],
  ["Bay Area", inBayArea],
]);
const settings = preferences(notify);
const pageSize = 12;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
const html = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

let cafes = [];
let community = [];
let position;
let locationRequest = 0;
let onlineStatus = "";
let shown = pageSize;
let tastes = new Set();
let signalsOnly = false;
let cities;
let exploreCity;
let city;
let savedOnly = false;
let filters = new Set();
let saved = new Set();
let journal = new Map();
let editedCafe;
let savedView = "";
let installPrompt;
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
  // An open sheet covers everything outside it.
  (panel.open ? panel : document.body).append(toast);
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
}

function openPanel(title, content, action = "") {
  byId("dialog-content").innerHTML = `
    <header><h2 id="dialog-title">${title}</h2>${action}
      <button class="icon-button close" aria-label="Close" autofocus>${icon("x")}</button>
    </header>${content}`;
  panel.querySelector(".close").onclick = () => panel.close();
  panel.showModal();
  panel.scrollTop = 0;
}

panel.onclick = event => {
  if (event.target === panel) panel.close();
};

function saveButton(cafe) {
  const active = saved.has(cafe.id);
  return `<button class="icon-button bookmark" aria-label="Save ${html(branchLabel(cafe))}"
    aria-pressed="${active}" data-save="${cafe.id}">${icon("bookmark", active)}</button>`;
}

// Every save writes a complete list, so take in what other windows have saved first.
function mergeSaved() {
  const merged = settings.merge({ saved, journal, community, tastes });
  if (merged) ({ saved, journal, community, tastes } = merged);
  return !!merged;
}

function toggleSaved(id) {
  const remove = saved.has(id);
  // Search cannot find a community café again, so its visit and note would be out of reach.
  if (remove && journal.has(id) && community.some(cafe => cafe.id === id) &&
      !confirm("Remove this community café? Its visit and note stay on this device, but you will not see them until you find the café again with Near me and an OpenStreetMap search.")) return;
  editedCafe = null;
  panel.close();
  mergeSaved();
  if (remove) saved.delete(id);
  else saved.add(id);

  if (settings.saveBookmarks(saved, community)) {
    notify(saved.has(id) ? "Saved to your guide" : "Removed from saved cafés");
  }
  const index = [...cards.children].findIndex(card => card.dataset.id === id);
  render(shown);
  // For you can reorder matches as a result of saving this café.
  const next = cards.querySelector(`[data-id="${id}"]`) ?? cards.children[Math.min(index, cards.children.length - 1)];
  const target = next?.querySelector(".bookmark") ?? byId("title");
  target.focus();
}

const shortDate = value => new Date(value).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });

function journalForm(cafe) {
  const { visited = "", note = "" } = journal.get(cafe.id) ?? {};
  return `<form class="journal rows" data-cafe="${cafe.id}">
    <label>I have visited<input type="checkbox" name="been" ${visited ? "checked" : ""}></label>
    <label ${visited ? "" : "hidden"}>Date<input type="date" name="visited" value="${visited}" max="${today()}"></label>
    <textarea name="note" rows="2" maxlength="1000" aria-label="Your notes" placeholder="Notes">${html(note)}</textarea>
    <p class="muted" role="status" hidden></p>
  </form>`;
}

function showBookmark(id) {
  const bookmark = panel.querySelector(".bookmark");
  bookmark.setAttribute("aria-pressed", saved.has(id));
  bookmark.innerHTML = icon("bookmark", saved.has(id));
}

// The browser silently cuts off text that goes past the limit.
function showNoteLimit({ note }) {
  const status = panel.querySelector(".journal [role=status]");
  const full = note.value.length >= note.maxLength;
  if (status.hidden !== full) return;
  status.hidden = !full;
  status.textContent = full ? `This note is full. A note holds up to ${note.maxLength.toLocaleString("en-US")} characters, and anything beyond that is not saved.` : "";
}

// Bring the open form up to date with another window, except for a field in use here.
function updateJournal(form, changed) {
  const { been, visited, note } = form.elements;
  const entry = journal.get(form.dataset.cafe) ?? { visited: "", note: "" };
  const inUse = field => field === changed ||
    (field === document.activeElement && document.hasFocus() && field.value !== field.defaultValue);
  if (note.value.trim() !== entry.note && !inUse(note)) {
    const { selectionStart, selectionEnd } = note;
    note.value = note.defaultValue = entry.note;
    if (note === document.activeElement) note.setSelectionRange(selectionStart, selectionEnd);
    showNoteLimit(form.elements);
  }
  if (visited.value !== entry.visited && !inUse(visited) && been !== changed) {
    visited.value = entry.visited;
    visited.defaultValue = entry.visited || visited.defaultValue;
    been.checked = !!entry.visited;
    visited.parentElement.hidden = !entry.visited;
  }
  showBookmark(form.dataset.cafe);
}

// Save as you type, so closing the panel or the app cannot discard a note.
function editJournal(event, cafe) {
  const form = event.currentTarget;
  const { been, visited, note } = form.elements;
  editedCafe = cafe.id;
  if (mergeSaved()) updateJournal(form, event.target);
  showNoteLimit(form.elements);
  if (event.target === been) {
    // Selecting the box again after clearing it by mistake brings back the recorded date.
    if (!been.checked) visited.defaultValue = journal.get(cafe.id)?.visited || visited.defaultValue;
    else visited.defaultValue ||= today();
    visited.value = been.checked ? visited.defaultValue : "";
  }
  // Typing a date passes through incomplete values. Keep the last complete one.
  if (event.target === visited && (!visited.value || !visited.validity.valid)) return;
  visited.parentElement.hidden = !been.checked;
  applyJournalEdit(journal, saved, cafe.id, {
    been: been.checked,
    visited: visited.validity.valid ? visited.value : "",
    note: note.value,
  });
  showBookmark(cafe.id);
  if (settings.saveJournal(journal)) settings.saveBookmarks(saved, community);
}

panel.addEventListener("close", () => {
  // A message shown in the sheet would otherwise disappear with it.
  if (panel.contains(byId("toast"))) document.body.append(byId("toast"));
  if (!editedCafe) return;
  const id = editedCafe;
  editedCafe = null;
  render(shown);
  (cards.querySelector(`[data-id="${id}"] .details`) ?? byId("title")).focus({ preventScroll: true });
});

// Another tab or the installed app shares this storage. Show what it saved.
function syncSaved() {
  if (!mergeSaved()) return;
  const focused = document.activeElement.closest("article")?.dataset.id;
  render(shown);
  if (focused) cards.querySelector(`[data-id="${focused}"] .details`)?.focus({ preventScroll: true });
  const form = panel.open && panel.querySelector(".journal");
  if (!form) return;
  editedCafe = form.dataset.cafe; // Closing the sheet then returns focus to the new card.
  updateJournal(form);
}

function directionsUrl(destination) {
  const place = encodeURIComponent(destination);
  return isIOS ? `https://maps.apple.com/?daddr=${place}` : `https://www.google.com/maps/dir/?api=1&destination=${place}`;
}

async function shareCafe(cafe, address) {
  try {
    await navigator.share({ title: cafe.name, text: [cafe.name, address].filter(Boolean).join("\n"), url: cafe.website || cafe.source });
  } catch (error) {
    if (error.name !== "AbortError") notify("This café could not be shared.");
  }
}

function sourceNotes(cafe) {
  const links = sources(cafe);
  const date = shortDate(cafe.checkedOn);
  const reason = reviewReason(cafe);
  return `<details class="source">
    <summary>Checked <time datetime="${cafe.checkedOn}">${date}</time>
      ${reason ? `<strong> · ${reason}</strong>` : ""}
    </summary>
    ${links.map(url => `<a href="${html(url)}" target="_blank" rel="noopener">
      ${html(url.slice("https://".length))}</a>`).join("")}
  </details>`;
}

function showCafe(id) {
  const cafe = allCafes().find(place => place.id === id);
  map.select(id);
  const address = [cafe.address, cafe.city, cafe.state].filter(Boolean).join(", ");
  const destination = cafe.osm ? `${cafe.lat},${cafe.lng}` : address;
  openPanel(html(cafe.name), `
    <p class="muted">${html(address || "See map for location")}</p>
    <div class="actions">
      <a class="button primary" href="${directionsUrl(destination)}" target="_blank" rel="noopener">Directions</a>
      ${cafe.website ? `<a href="${html(cafe.website)}" target="_blank" rel="noopener noreferrer">Website</a>` : ""}
      ${navigator.share ? '<button class="link share">Share</button>' : ""}
    </div>
    ${cafe.osm ? `
      <p>${communityNote(cafe)} Check the menu and ask about the beans before visiting.</p>
    ` : `
      <p>${html(cafe.description)}</p>
      <div><h3>What to try</h3>${cafe.highlights.map(text => `<p>${html(text)}</p>`).join("")}</div>
    `}
    ${cafe.tags.length ? `<div><h3>Filed under</h3><p>${sentence(cafe.tags)}</p></div>` : ""}
    ${journalForm(cafe)}
    ${cafe.osm
      ? `<p class="source"><a href="${cafe.source}" target="_blank" rel="noopener">© OpenStreetMap contributors</a></p>`
      : sourceNotes(cafe)}`, saveButton(cafe));
  const form = panel.querySelector(".journal");
  form.oninput = event => editJournal(event, cafe);
  form.onsubmit = event => event.preventDefault();
  showNoteLimit(form.elements);
  const share = panel.querySelector(".share");
  if (share) share.onclick = () => shareCafe(cafe, address);
}

function sentence(tags) {
  const text = tags.join(", ").toLowerCase();
  return text[0].toUpperCase() + text.slice(1);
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
  exploreCity = name;
  settings.saveCity(name);
}

function chooseCity() {
  openPanel("Choose a city", `
    <input id="city-search" type="search" aria-label="Find a city" placeholder="Find a city" autocomplete="off">
    <p id="city-empty" class="muted" role="status" hidden>No matching cities.</p>
    <div class="rows">${cities.map(name => `
      <button data-city="${html(name)}" aria-pressed="${city === name}">${html(cityLabel(name))}${city === name ? icon("check") : ""}</button>`).join("")}
    </div>`);
  const options = panel.querySelectorAll("[data-city]");
  const field = byId("city-search");
  // On a phone the keyboard would cover the list.
  if (!matchMedia("(pointer: coarse)").matches) field.focus();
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
      // Widening the search should work just like the “Search all cities” button.
      if (city === "") showFromTop();
      else clearFilters();
    };
  }
}

function chooseTags(personal = false) {
  const selected = personal ? tastes : filters;
  openPanel(personal ? "My taste" : "Filters", `
    <form>
      ${personal ? '<p class="muted">Cafés that match come first.</p>' : ""}
      <div class="rows">
        ${personal ? "" : `<label>Any sign of specialty coffee<input type="checkbox" name="signals" ${signalsOnly ? "checked" : ""}></label>`}
        ${allTags.map(tag => `
          <label>${tag}<input type="checkbox" name="tag" value="${tag}" ${selected.has(tag) ? "checked" : ""}></label>`).join("")}
      </div>
      <div class="actions">
        <button type="button" class="button">Clear</button>
        <button class="button primary">${personal ? "Save" : ""}</button>
      </div>
    </form>`);
  const form = panel.querySelector("form");
  // Say what the button will do before it is pressed.
  const preview = () => {
    if (personal) return;
    const data = new FormData(form);
    const count = results(bookmarks(), { filters: new Set(data.getAll("tag")), signalsOnly: data.has("signals") }).length;
    form.querySelector(".primary").textContent = count ? `Show ${countCafes(count)}` : "No cafés match";
  };
  form.oninput = preview;
  form.querySelector("button").onclick = () => {
    for (const input of form.querySelectorAll("input")) input.checked = false;
    preview();
  };
  preview();
  form.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(form);
    const tags = new Set(data.getAll("tag"));
    if (personal) {
      tastes = tags;
      sort.value = tastes.size ? "personal" : "guide";
      settings.saveTastes(tastes);
    } else {
      filters = tags;
      signalsOnly = data.has("signals");
    }
    panel.close();
    render();
  };
}

function clearFilters() {
  search.value = "";
  filters.clear();
  signalsOnly = false;
  render();
}

function setLocating(active) {
  byId("near-me").disabled = active;
  labelNearMe();
}

// Once the title says Near me, the button only refreshes the location.
function labelNearMe() {
  byId("near-me-label").textContent = byId("near-me").disabled ? "Locating…" : city === "nearby" ? "Update" : "Near me";
}

function cancelLocationRequest() {
  locationRequest++;
  setLocating(false);
  if (!position && sort.value === "distance") sort.value = "guide";
}

function locate(nearby) {
  const request = ++locationRequest;
  setLocating(true);
  function unavailable() {
    if (request !== locationRequest) return;
    setLocating(false);
    if (sort.value === "distance") sort.value = "guide";
    notify("Your location is unavailable. Allow location access or choose a city.");
    render();
  }
  if (!navigator.geolocation) return unavailable();
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    if (request !== locationRequest) return;
    setLocating(false);
    position = { lat: coords.latitude, lng: coords.longitude };
    if (nearby) {
      city = exploreCity = "nearby";
      onlineStatus = "";
      community = community.filter(c => saved.has(c.id));
      sort.value = "distance";
      clearFilters();
      window.scrollTo(0, 0);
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
    onlineStatus = added.length ? "Includes community listings." : "No additional community cafés were found.";
  } catch {
    if (position === center) onlineStatus = "Online search is unavailable. Local results are shown.";
  } finally {
    byId("online").disabled = false;
    if (city === "nearby" && position === center) render(shown);
  }
}

const countCafes = count => `${count} ${count === 1 ? "café" : "cafés"}`;

function results(savedCafes, choices = { filters, signalsOnly }) {
  const shelf = savedView
    ? savedCafes.filter(cafe => !!journal.get(cafe.id)?.visited === (savedView === "visited"))
    : savedCafes;
  const directory = savedOnly ? shelf : city === "nearby" ? allCafes() : cafes;
  return searchCafes(directory, {
    city, region: regions.get(city), query: search.value, ...choices,
    sort: sort.value, position, tastes, bookmarks: savedCafes,
  });
}

// Just enough to decide whether to look closer. The rest is in the sheet.
function card(cafe) {
  const { visited, note } = journal.get(cafe.id) ?? {};
  const place = cafe.osm ? [cafe.address, cafe.city] : [cafe.neighborhood, city !== cafe.city && cafe.city];
  if (cafe.miles != null) place.push(`${cafe.miles.toFixed(1)} mi`);
  const reason = cafe.matches?.length ? "Your taste: " + cafe.matches.join(", ").toLowerCase() :
    cafe.similar?.length ? "Like your saved cafés: " + cafe.similar.join(", ").toLowerCase() : "";
  // The opening line of each note is written to stand alone. The sheet has the rest.
  const opening = cafe.osm ? "Listed on OpenStreetMap. This entry has not been checked." : cafe.description.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? cafe.description;
  return `<article data-id="${cafe.id}">
    <div>
      <h2><button class="details" aria-label="${html(branchLabel(cafe))}" aria-haspopup="dialog">${html(cafe.name)}</button></h2>
      <p class="muted">${html(place.filter(Boolean).join(", "))}</p>
      <p>${html(opening)}</p>
      ${reason ? `<p class="reason">${reason}</p>` : ""}
      ${visited ? `<p class="visited">Visited ${shortDate(visited)}</p>` : ""}
      ${note ? `<p class="note">“${html(note)}”</p>` : ""}
    </div>
    ${saveButton(cafe)}
  </article>`;
}

function emptyState(savedCount) {
  const empty = (glyph, title, content) => `<div class="empty">${icon(glyph)}<h2>${title}</h2>${content}</div>`;
  if (savedOnly && !savedCount) return empty("bookmark", "No saved cafés", "<p>Select the bookmark next to a café you want to visit.</p>");
  if (city === "nearby" && !savedOnly && !search.value && !filters.size && !signalsOnly) {
    return empty("locate", `No cafés within ${radiusMiles} miles`, '<button class="button" id="nearest">Show the nearest</button>');
  }
  return empty("search", "No matching cafés",
    (city && !savedOnly ? '<button class="button" id="search-all">Search all cities</button>' : "") +
    `<button class="link" id="reset">${savedOnly ? "Show all saved" : "Clear search and filters"}</button>`);
}

function render(count = pageSize) {
  const savedCafes = bookmarks();
  const matches = results(savedCafes);
  shown = count;
  const places = matches.slice(0, shown);
  const nearby = city === "nearby" && !savedOnly;
  byId("clear-search").hidden = !search.value;
  byId("more").hidden = matches.length <= shown;
  byId("city-label").textContent = nearby || !city ? cityLabel(city) : city;
  byId("result-count").textContent = countCafes(matches.length) +
    (nearby ? ` within ${radiusMiles} miles` : "");
  labelNearMe();
  byId("nearby").hidden = !nearby;
  byId("nearby-status").textContent = onlineStatus || "Finds more cafés by sharing your approximate location.";
  byId("saved-views").hidden = !savedOnly || !savedCafes.length;
  for (const button of savedViews) button.setAttribute("aria-pressed", savedView === button.dataset.view);
  const active = filters.size + signalsOnly;
  byId("filter-count").textContent = active;
  byId("filter-count").hidden = !active;
  byId("filter-button").setAttribute("aria-label", active ? `Filters, ${active} on` : "Filters");

  const note = byId("match-note");
  const personal = sort.value === "personal";
  const credit = matches.some(c => c.osm);
  note.hidden = !personal && !credit;
  note.innerHTML = (personal ? '<button class="link" id="edit-taste">Edit my taste</button> ' : "") +
    (credit ? '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>' : "");

  // A map needs one city. Saved cafés get one when they are all in the same place.
  const mapCity = nearby ? cityForArea(position) : savedOnly ? matches[0] && cityForArea(matches[0]) : city;
  const canMap = mapCity && !regions.has(mapCity) && matches.every(cafe => covers(mapCity, cafe));
  mapToggle.hidden = !canMap;
  mapToggle.setAttribute("aria-pressed", showMap);
  byId("map-panel").hidden = !showMap || !canMap;
  if (canMap) map.setPlaces(matches, mapCity, nearby ? position : null);
  cards.innerHTML = places.length ? places.map(card).join("") : emptyState(savedCafes.length);
}

function showFromTop() {
  render();
  byId("title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function navigate() {
  cancelLocationRequest();
  savedOnly = location.hash === "#saved";
  savedView = "";
  city = savedOnly ? "" : exploreCity;
  byId("city-button").hidden = byId("near-me").hidden = savedOnly;
  byId("saved-title").hidden = byId("backup-button").hidden = !savedOnly;
  byId("nav-explore").setAttribute("aria-current", savedOnly ? "false" : "page");
  byId("nav-saved").setAttribute("aria-current", savedOnly ? "page" : "false");
  clearFilters();
  window.scrollTo(0, 0);
}

async function downloadBackup() {
  const file = new File([createBackup({ saved, journal, community, tastes })], `good-grounds-${today()}.json`, { type: "application/json" });
  // Home Screen apps on iOS cannot reliably download a file, but can share one to Files.
  if (isIOS && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

async function restoreFrom(file) {
  let restored;
  try {
    const text = await file.text();
    syncSaved();
    restored = restoreBackup(text, { saved, journal, community, tastes });
  } catch (error) {
    notify(error instanceof NewerBackup
      ? "This backup needs a newer version of Good Grounds. Close the guide, then open it while online to update."
      : "This file is not a Good Grounds backup.");
    return;
  }
  if (!settings.saveAll(restored)) {
    notify("This browser could not store the backup. Nothing was changed.");
    return;
  }
  const before = bookmarks().length;
  ({ saved, journal, community, tastes } = restored);
  // Count the cafés that can be shown. A backup may name some that have left the guide.
  const added = bookmarks().length - before;
  panel.close();
  render();
  notify(added ? `Backup restored. ${countCafes(added)} added.` : "Backup restored. No new cafés were added.");
}

function openBackup() {
  openPanel("Back up or restore", `
    <p>A backup file holds your saved cafés, visits, notes and tastes. Use it to move them to another device, browser or web address. Anyone with the file can read your notes.</p>
    <p>Restoring adds to what is already here. If a café has a note in both places, the one on this device is kept.</p>
    <div class="actions">
      <button class="button primary" id="download-backup">Back up</button>
      <button class="button" id="choose-backup">Restore</button>
    </div>
    <input id="backup-file" type="file" accept=".json,application/json" aria-label="Backup file" hidden>`);
  const field = byId("backup-file");
  byId("download-backup").onclick = downloadBackup;
  byId("choose-backup").onclick = () => field.click();
  field.onchange = async () => {
    if (field.files[0]) await restoreFrom(field.files[0]);
    field.value = "";
  };
}

function setupInstall() {
  const button = byId("install-button");
  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  // Installation needs HTTPS. The portable file and LAN preview cannot offer it.
  button.hidden = !isIOS || installed || !window.isSecureContext || location.protocol === "file:";
  // Ask the browser not to clear bookmarks and notes when storage runs low.
  if (installed) navigator.storage?.persist?.().catch(() => {});
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    button.hidden = false;
  });
  window.addEventListener("appinstalled", () => { button.hidden = true; });
  button.onclick = () => {
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt = null;
      button.hidden = true;
      return;
    }
    openPanel("Add to Home Screen", `
      <ol>
        <li>Open this page in Safari.</li>
        <li>Tap <strong>Share</strong>. It may be under the ••• menu.</li>
        <li>Tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
        <li>Open the app once while online to download the maps.</li>
      </ol>
      <p class="muted">Do this before saving cafés. The app keeps its own list, separate from Safari, and Safari may delete the list in the browser if you use Safari for seven days without using this guide. If you have already saved cafés here, open <strong>Saved</strong>, choose <strong>Back up or restore</strong>, then restore the file in the app.</p>`);
  };
}

function start() {
  cities = [...new Set(cafes.map(cafe => cafe.city))].sort();
  cities.unshift("", ...[...regions.keys()].filter(name => cafes.some(regions.get(name))));
  ({ saved, journal, community, tastes, exploreCity } = settings.load(cities, ""));
  if (tastes.size) sort.value = "personal";

  if (byId("guide-assets")) byId("offline-status").textContent = "Offline file";
  byId("guide-button").onclick = () => openPanel("About", `
    <p>Good Grounds covers ${cafes.length} cafés, most of them in California. The selection is based on how each one sources, roasts and brews its coffee, and star ratings are not considered.</p>
    <p>Hours change, so please check the café’s website before a visit. Each entry shows the date its details were last checked.</p>
    <p>Your saved cafés and notes stay on this device, and clearing this site’s data deletes them. You can make a backup from Saved. The guide and its maps work offline once they have downloaded.</p>
    ${byId("guide-assets") ? "" : '<p><a href="./docs/index.html">Read the handbook</a></p>'}`);
  byId("backup-button").onclick = openBackup;
  byId("city-button").onclick = chooseCity;
  byId("filter-button").onclick = () => chooseTags(false);
  byId("near-me").onclick = () => locate(true);
  byId("online").onclick = loadNearby;
  byId("more").onclick = () => {
    const next = shown;
    render(shown + pageSize);
    cards.children[next].querySelector(".details").focus();
  };
  for (const button of savedViews) {
    button.onclick = () => {
      savedView = button.dataset.view;
      render();
    };
  }
  mapToggle.onclick = () => {
    showMap = !showMap;
    render(shown);
  };
  function clearSearch() {
    search.value = "";
    search.focus();
    render();
  }
  byId("clear-search").onclick = clearSearch;
  search.oninput = () => render();
  search.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key === "Enter") search.blur();
    if (event.key === "Escape" && search.value) {
      event.preventDefault();
      clearSearch();
    }
  };
  sort.onchange = () => sort.value === "distance" && !position ? locate(false) : render();
  document.querySelector(".skip-link").onclick = event => {
    event.preventDefault();
    byId("title").focus();
  };
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.save) toggleSaved(button.dataset.save);
    if (button.matches(".details")) showCafe(button.closest("article").dataset.id);
    if (button.id === "edit-taste") chooseTags(true);
    if (button.id === "search-all") {
      selectCity("");
      showFromTop();
    }
    if (button.id === "nearest") {
      selectCity("");
      sort.value = "distance";
      showFromTop();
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
  // Safari only shows pressed states when the page listens for touches.
  document.addEventListener("touchstart", () => {}, { passive: true });
  window.addEventListener("hashchange", navigate);
  // A window in the background may miss the storage event, so check again on return.
  window.addEventListener("storage", syncSaved);
  window.addEventListener("pageshow", syncSaved);
  document.addEventListener("visibilitychange", syncSaved);
  setupInstall();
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
  start();
} catch (error) {
  console.error(error);
  cards.innerHTML = '<p class="empty">The guide could not be opened. <a href="./">Try again</a></p>';
}
