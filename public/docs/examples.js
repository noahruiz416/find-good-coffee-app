// These exercises use guide data only. They never read or write personal settings.
import { branchLabel, checkDirectory, isSignal, sources } from "../js/directory.js";
import { recommend } from "../js/discovery.js";

const byId = id => document.getElementById(id);
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function inspector(cafes) {
  const select = byId("record");
  for (const cafe of cafes.sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name))) {
    select.add(new Option(cafe.city + ": " + branchLabel(cafe), cafe.id));
  }
  function display() {
    const cafe = cafes.find(c => c.id === select.value);
    const list = tags => tags.join(", ").toLowerCase() || "none recorded";
    const practices = list(cafe.tags.filter(isSignal));
    const others = list(cafe.tags.filter(tag => !isSignal(tag)));
    const links = element("ul", "");
    for (const url of sources(cafe)) {
      const item = element("li", "");
      const link = element("a", url.slice(8));
      link.href = url;
      item.append(link);
      links.append(item);
    }
    byId("evidence").replaceChildren(
      element("p", cafe.address + ", " + cafe.city + ", " + cafe.state),
      element("p", `Specialty practices: ${practices}. Also listed: ${others}.`),
      element("p", cafe.description), element("p", cafe.highlights.join(" ")),
      element("p", `Checked ${cafe.checkedOn}. ID: ${cafe.id}`), links
    );
  }
  select.value = cafes.some(c => c.id === "temple-k") ? "temple-k" : cafes[0].id;
  select.onchange = display;
  display();
  byId("picker").hidden = false;
}

function ranking(cafes) {
  const places = cafes.filter(c => c.city === "Portland");
  const taste = byId("taste");
  const saved = byId("bookmark");
  function update() {
    const bookmarks = saved.checked ? places.filter(c => c.id === "coava-brew-bar") : [];
    const ranked = recommend(places, new Set([taste.value]), bookmarks);
    byId("ranking").replaceChildren(...ranked.slice(0, 4).map(c => {
      const why = [];
      if (c.matches.length) why.push("matches " + c.matches.join(", ").toLowerCase());
      if (c.similar.length) why.push("shares " + c.similar.join(", ").toLowerCase() + " with Coava");
      return element("li", c.name + ": " + (why.join(" and ") || "no preference match"));
    }));
  }
  taste.onchange = saved.onchange = update;
  update();
  byId("demo").hidden = false;
}

try {
  const response = await fetch("../data/cafes.json");
  const { cafes } = checkDirectory(await response.json());
  if (cafes.length) (byId("picker") ? inspector : ranking)(cafes);
} catch (error) {
  // Static examples remain readable when opening downloaded chapters without a server.
  console.warn("Interactive examples are unavailable:", error);
}
