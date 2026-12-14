import { localAsset } from "./assets.js";

// Local vector sheets use Web Mercator, with 512 map units per source tile at z13.
const WORLD = 512 * 2 ** 13;
const eastBay = { state: "CA", slug: "east-bay", origin: [1312, 3163], size: [1536, 1536], center: [37.844, -122.27] };
const southBay = { state: "CA", slug: "south-bay", origin: [1319, 3178], size: [2560, 2048], center: [37.316, -121.928] };
const peninsula = { state: "CA", slug: "palo-alto", origin: [1315, 3175], size: [1024, 1024], center: [37.444, -122.163] };
const bayAreaMaps = {
  "Redwood City": { state: "CA", slug: "redwood-city", origin: [1314, 3174], size: [1024, 1024], center: [37.48674, -122.22671] },
  "Burlingame": { state: "CA", slug: "burlingame", origin: [1311, 3171], size: [1024, 1024], center: [37.58991, -122.33607] },
  "Martinez": { state: "CA", slug: "martinez", origin: [1316, 3158], size: [1024, 1024], center: [38.01649, -122.13685] },
  "Napa": { state: "CA", slug: "napa", origin: [1312, 3150], size: [1024, 1536], center: [38.29225, -122.28925] },
  "San Francisco": { state: "CA", slug: "san-francisco", origin: [1308, 3164], size: [2560, 2560], center: [37.773, -122.427] },
  Oakland: eastBay,
  Berkeley: eastBay,
  "San Jose": southBay,
  "Santa Clara": southBay,
  Campbell: southBay,
  "Palo Alto": peninsula,
  "Menlo Park": peninsula,
  "Mill Valley": { state: "CA", slug: "mill-valley", origin: [1306, 3162], size: [1536, 1024], center: [37.906, -122.548] },
  Healdsburg: { state: "CA", slug: "healdsburg", origin: [1299, 3141], size: [1024, 1024], center: [38.612, -122.87] },
};
const cities = {
  ...bayAreaMaps,
  "Auburn": { state: "CA", slug: "auburn", origin: [1340, 3133], size: [1024, 1024], center: [38.90098, -121.06887] },
  "Culver City": { state: "CA", slug: "culver-city", origin: [1400, 3272], size: [1024, 1024], center: [33.99661, -118.43509] },
  "Davis": { state: "CA", slug: "davis", origin: [1325, 3143], size: [1024, 1024], center: [38.54381, -121.73954] },
  "Encinitas": { state: "CA", slug: "encinitas", origin: [1426, 3297], size: [1024, 1536], center: [33.04836, -117.29635] },
  "Escondido": { state: "CA", slug: "escondido", origin: [1431, 3295], size: [1024, 1024], center: [33.12297, -117.07852] },
  "Folsom": { state: "CA", slug: "folsom", origin: [1339, 3140], size: [1024, 1024], center: [38.65473, -121.12117] },
  "La Mesa": { state: "CA", slug: "la-mesa", origin: [1432, 3305], size: [1024, 1024], center: [32.76109, -117.01838] },
  "Manhattan Beach": { state: "CA", slug: "manhattan-beach", origin: [1401, 3275], size: [1024, 1024], center: [33.8867, -118.40456] },
  "Oceanside": { state: "CA", slug: "oceanside", origin: [1424, 3293], size: [1024, 1024], center: [33.19874, -117.3754] },
  "Oxnard": { state: "CA", slug: "oxnard", origin: [1383, 3265], size: [1024, 1024], center: [34.24054, -119.17702] },
  "Redondo Beach": { state: "CA", slug: "redondo-beach", origin: [1401, 3276], size: [1024, 1024], center: [33.81692, -118.38617] },
  "Roseville": { state: "CA", slug: "roseville", origin: [1335, 3136], size: [1536, 1536], center: [38.75858, -121.26838] },
  "Santa Monica": { state: "CA", slug: "santa-monica", origin: [1398, 3271], size: [1536, 1024], center: [34.02068, -118.48616] },
  "Solana Beach": { state: "CA", slug: "solana-beach", origin: [1426, 3299], size: [1024, 1024], center: [32.98929, -117.26976] },
  "Ventura": { state: "CA", slug: "ventura", origin: [1382, 3265], size: [1024, 1024], center: [34.24422, -119.20985] },
  "Woodland": { state: "CA", slug: "woodland", origin: [1324, 3139], size: [1024, 1024], center: [38.67697, -121.7733] },
  "Costa Mesa": { state: "CA", slug: "costa-mesa", origin: [1412, 3280], size: [1024, 1024], center: [33.69447, -117.92575] },
  "Fullerton": { state: "CA", slug: "fullerton", origin: [1412, 3275], size: [1024, 1024], center: [33.8566, -117.92595] },
  "Long Beach": { state: "CA", slug: "long-beach", origin: [1406, 3278], size: [1536, 1024], center: [33.76786, -118.16151] },
  "Pasadena": { state: "CA", slug: "pasadena", origin: [1406, 3267], size: [2048, 1536], center: [34.14399, -118.12269] },
  "Arcata": { state: "CA", slug: "arcata", origin: [1271, 3074], size: [1024, 1024], center: [40.86789, -124.08638] },
  "Bakersfield": { state: "CA", slug: "bakersfield", origin: [1387, 3233], size: [1024, 1024], center: [35.3751, -119.01216] },
  "Carlsbad": { state: "CA", slug: "carlsbad", origin: [1425, 3294], size: [1024, 1024], center: [33.16468, -117.35218] },
  "Chico": { state: "CA", slug: "chico", origin: [1322, 3108], size: [1024, 1024], center: [39.72792, -121.83957] },
  "Clovis": { state: "CA", slug: "clovis", origin: [1371, 3193], size: [1024, 1024], center: [36.82349, -119.70093] },
  "Fresno": { state: "CA", slug: "fresno", origin: [1369, 3194], size: [1024, 1024], center: [36.7616, -119.80279] },
  "Grass Valley": { state: "CA", slug: "grass-valley", origin: [1340, 3123], size: [1024, 1024], center: [39.21818, -121.06217] },
  "Joshua Tree": { state: "CA", slug: "joshua-tree", origin: [1448, 3268], size: [1024, 1024], center: [34.13536, -116.31655] },
  "Laguna Beach": { state: "CA", slug: "laguna-beach", origin: [1414, 3284], size: [1536, 1024], center: [33.54597, -117.79385] },
  "Lodi": { state: "CA", slug: "lodi", origin: [1335, 3155], size: [1024, 1024], center: [38.13767, -121.27366] },
  "Los Angeles": { state: "CA", slug: "los-angeles", origin: [1402, 3268], size: [2560, 2048], center: [34.07859, -118.26205] },
  "Modesto": { state: "CA", slug: "modesto", origin: [1342, 3169], size: [1024, 1024], center: [37.641, -120.99944] },
  "Monterey": { state: "CA", slug: "monterey", origin: [1321, 3199], size: [1024, 1024], center: [36.59942, -121.89181] },
  "Morro Bay": { state: "CA", slug: "morro-bay", origin: [1345, 3234], size: [1024, 1024], center: [35.36573, -120.84908] },
  "Mount Shasta": { state: "CA", slug: "mount-shasta", origin: [1312, 3061], size: [1024, 1024], center: [41.31323, -122.312] },
  "Newport Beach": { state: "CA", slug: "newport-beach", origin: [1412, 3282], size: [1024, 1024], center: [33.6276, -117.90836] },
  "Orange": { state: "CA", slug: "orange", origin: [1413, 3277], size: [1024, 1024], center: [33.80861, -117.85692] },
  "Palm Springs": { state: "CA", slug: "palm-springs", origin: [1443, 3276], size: [1024, 1536], center: [33.81928, -116.54295] },
  "Paso Robles": { state: "CA", slug: "paso-robles", origin: [1349, 3226], size: [1024, 1024], center: [35.62678, -120.6921] },
  "Redding": { state: "CA", slug: "redding", origin: [1310, 3083], size: [1024, 1024], center: [40.58646, -122.39352] },
  "Redlands": { state: "CA", slug: "redlands", origin: [1428, 3270], size: [1024, 1024], center: [34.06329, -117.18782] },
  "Riverside": { state: "CA", slug: "riverside", origin: [1425, 3272], size: [1024, 1024], center: [33.97725, -117.34819] },
  "San Diego": { state: "CA", slug: "san-diego", origin: [1424, 3299], size: [6144, 5632], center: [32.80467, -117.16664] },
  "San Juan Capistrano": { state: "CA", slug: "san-juan-capistrano", origin: [1417, 3285], size: [1536, 1024], center: [33.50099, -117.66435] },
  "San Luis Obispo": { state: "CA", slug: "san-luis-obispo", origin: [1349, 3236], size: [1024, 1024], center: [35.27895, -120.66293] },
  "Santa Barbara": { state: "CA", slug: "santa-barbara", origin: [1371, 3260], size: [1024, 1024], center: [34.41727, -119.69258] },
  "Santa Cruz": { state: "CA", slug: "santa-cruz", origin: [1318, 3188], size: [2048, 1536], center: [36.96966, -121.99906] },
  "Truckee": { state: "CA", slug: "truckee", origin: [1360, 3120], size: [1024, 1024], center: [39.32746, -120.18578] },
  Sacramento: { state: "CA", slug: "sacramento", origin: [1330, 3142], size: [2048, 1536], center: [38.573, -121.479] },
  Portland: { state: "OR", slug: "portland", origin: [1302, 2928], size: [2560, 2560], center: [45.522, -122.667] },
  "New York": { state: "NY", slug: "new-york", origin: [2410, 3075], size: [3072, 4096], center: [40.731, -73.98] },
};

const waterways = {
  Portland: [["Willamette River", 45.5232, -122.6691, -83]],
  "San Francisco": [["San Francisco Bay", 37.805, -122.375, -45], ["Pacific Ocean", 37.759, -122.521, -80]],
  "New York": [["East River", 40.7187, -73.9659, -66], ["Hudson River", 40.7426, -74.0183, -70]],
};

const icons = {
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<circle cx="12" cy="12" r="6.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
};
const pinShape = '<svg aria-hidden="true" viewBox="0 0 36 45"><path d="M18 1.8C9.5 1.8 3.2 8 3.2 16.4c0 8.9 10.2 20.1 13.5 24.4.7.9 1.9.9 2.6 0 3.2-4.3 13.5-15.5 13.5-24.4C32.8 8 26.5 1.8 18 1.8Z"/></svg>';
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function project(lat, lng, sheet) {
  const radians = clamp(lat, -85, 85) * Math.PI / 180;
  return [
    ((lng + 180) / 360) * WORLD - sheet.origin[0] * 512,
    ((1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2) * WORLD - sheet.origin[1] * 512,
  ];
}

export function covers(city, { lat, lng }) {
  const sheet = cities[city];
  return typeof city === "string" && Object.hasOwn(cities, city) &&
    Number.isFinite(lat) && Number.isFinite(lng) &&
    project(lat, lng, sheet).every((value, i) => value >= 0 && value < sheet.size[i]);
}

export function fitsMap(cafe) {
  return covers(cafe.city, cafe) && cities[cafe.city].state === cafe.state;
}

export function inCalifornia(cafe) {
  // Saved community listings may have coordinates but no state or city.
  return cafe.osm ? cities[cityForArea(cafe)]?.state === "CA" : cafe.state === "CA";
}

export function inBayArea(cafe) {
  return Object.hasOwn(bayAreaMaps, cafe.city) && covers(cafe.city, cafe);
}

export function cityForArea(point) {
  return Object.keys(cities).find(city => covers(city, point));
}

function element(tag, className, parent) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (parent) parent.append(el);
  return el;
}

function mapButton(parent, title, icon, action) {
  const button = element("button", "", parent);
  button.type = "button";
  button.title = title;
  button.setAttribute("aria-label", title);
  button.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[icon] + "</svg>";
  button.addEventListener("click", action);
  return button;
}

const labelCache = new Map();
function loadLabels(slug) {
  if (!labelCache.has(slug)) {
    const data = fetch(localAsset("./maps/" + slug + ".json")).then(response => {
      if (!response.ok) throw new Error("Map labels unavailable");
      return response.json();
    }).catch(error => {
      labelCache.delete(slug);
      throw error;
    });
    labelCache.set(slug, data);
  }
  return labelCache.get(slug);
}

export function createMap(container, { onSelect } = {}) {
  if (!document.querySelector("link[data-coffee-carto]")) {
    const css = element("link", "", document.head);
    css.rel = "stylesheet";
    css.dataset.coffeeCarto = "";
    css.href = localAsset("./map.css");
  }

  const map = element("div", "coffee-carto", container);
  map.setAttribute("role", "region");
  map.tabIndex = 0;
  map.setAttribute("aria-label", "Café street map. Use arrow keys to pan, plus and minus to zoom, or Home to fit cafés.");
  const base = element("img", "coffee-carto-sheet", map);
  base.alt = "";
  base.draggable = false;
  const canvas = element("canvas", "coffee-carto-labels", map);
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  const markers = element("div", "coffee-carto-markers", map);
  const dot = element("span", "coffee-carto-location", map);
  dot.hidden = true;
  dot.title = "Your location";

  const compass = element("div", "coffee-carto-compass", map);
  compass.setAttribute("aria-hidden", "true");
  compass.innerHTML = '<span>N</span><svg width="13" height="22" viewBox="0 0 13 22"><path d="m6.5 1 5.2 17.7-5.2-3.4-5.2 3.4Z" fill="#4a5045"/><path d="M6.5 1v14.3l5.2 3.4Z" fill="#a1a293"/></svg>';

  const controls = element("div", "coffee-carto-controls", map);
  const zoomGroup = element("div", "coffee-carto-zoom", controls);
  const plus = mapButton(zoomGroup, "Zoom in", "plus", () => zoomAt(scale * Math.SQRT2));
  const minus = mapButton(zoomGroup, "Zoom out", "minus", () => zoomAt(scale / Math.SQRT2));
  mapButton(controls, "Fit cafés on map", "fit", resetView);

  const ruler = element("div", "coffee-carto-scale", map);
  ruler.setAttribute("aria-hidden", "true");
  const rulerText = element("span", "", ruler);
  const rulerLine = element("i", "", ruler);
  const attribution = element("div", "coffee-carto-attribution", map);
  attribution.innerHTML = '<a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>';
  const message = element("div", "coffee-carto-status", map);
  message.setAttribute("role", "status");
  message.hidden = true;
  base.addEventListener("error", () => {
    message.textContent = "Street map unavailable";
    message.hidden = false;
  });
  base.addEventListener("load", () => { message.hidden = true; });

  let city = "Portland", sheet = cities[city], initialized = false;
  let activePlaces = [], labels = [], userPoint = null, selectedId = null;
  let width = 0, height = 0, scale = 1, center = project(...sheet.center, sheet);
  let pendingFrame = 0, destroyed = false, userMoved = false;
  const markerNodes = new Map(), pointers = new Map();

  function minScale() {
    return Math.max(width / sheet.size[0], height / sheet.size[1]);
  }

  function constrain() {
    scale = clamp(scale, minScale(), Math.max(minScale(), 3.8));
    center[0] = clamp(center[0], width / (2 * scale), sheet.size[0] - width / (2 * scale));
    center[1] = clamp(center[1], height / (2 * scale), sheet.size[1] - height / (2 * scale));
  }

  function screenPoint([x, y]) {
    return [(x - center[0]) * scale + width / 2, (y - center[1]) * scale + height / 2];
  }

  function requestDraw() {
    if (!pendingFrame && !destroyed) pendingFrame = requestAnimationFrame(draw);
  }

  function resetView() {
    userMoved = false;
    const all = activePlaces.map(p => p.point);
    if (userPoint) all.push(userPoint);
    if (!all.length || !width || !height) {
      center = project(...sheet.center, sheet);
      scale = 0.75;
    } else {
      const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
      const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
      const padX = width < 440 ? 36 : 54;
      const padY = 74;
      scale = Math.min((width - 2 * padX) / Math.max(1, right - left), (height - 2 * padY) / Math.max(1, bottom - top), 1.25);
      center = [(left + right) / 2, (top + bottom) / 2 - 9 / Math.max(0.3, scale)];
    }
    constrain();
    requestDraw();
  }

  function zoomAt(next, x = width / 2, y = height / 2) {
    const newScale = clamp(next, minScale(), Math.max(minScale(), 3.8));
    const factor = 1 / scale - 1 / newScale;
    center[0] += (x - width / 2) * factor;
    center[1] += (y - height / 2) * factor;
    scale = newScale;
    userMoved = true;
    constrain();
    requestDraw();
  }

  function drawLabels(blocked) {
    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    function paint(name, point, type, degrees) {
      const [x,y] = screenPoint(point);
      if (x < -60 || y < -20 || x > width + 60 || y > height + 20) return;
      const area = type === "area", water = type === "water";
      ctx.font = water ? 'italic 14px Georgia, serif' : (area ? '600 9px Arial, sans-serif' : '500 9px Arial, sans-serif');
      const text = area ? name.toLocaleUpperCase("en-US") : name;
      const spacing = area ? 1.1 : water ? 0.9 : 0;
      const textWidth = ctx.measureText(text).width + spacing * (text.length - 1);
      const rad = degrees * Math.PI / 180;
      const boxW = Math.abs(Math.cos(rad)) * textWidth + Math.abs(Math.sin(rad)) * 11;
      const boxH = Math.abs(Math.sin(rad)) * textWidth + Math.abs(Math.cos(rad)) * 11;
      const dx = boxW / 2 + (area ? 9 : 5), dy = boxH / 2 + (area ? 8 : 4);
      if (blocked.some(([bx, by, bw, bh]) => Math.abs(x - bx) < dx + bw && Math.abs(y - by) < dy + bh)) return;
      blocked.push([x, y, dx, dy]);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(rad);
      ctx.fillStyle = water ? "#54777c" : area ? "#67685b" : "#858273";
      ctx.strokeStyle = water ? "rgba(183,209,208,.8)" : "rgba(245,243,234,.88)";
      ctx.lineWidth = area ? 2.8 : 2.1;
      if (spacing) {
        ctx.textAlign = "left";
        let offset = -textWidth / 2;
        for (const char of text) {
          ctx.strokeText(char, offset, 0);
          ctx.fillText(char, offset, 0);
          offset += ctx.measureText(char).width + spacing;
        }
      } else {
        ctx.strokeText(text, 0, 0);
        ctx.fillText(text, 0, 0);
      }
      ctx.restore();
    }
    for (const [name, lat, lng, degrees] of waterways[city] ?? []) paint(name, project(lat, lng, sheet), "water", degrees);
    for (const [name,x,y,type,degrees] of labels) {
      if (type === "area" || scale >= 0.83) paint(name, [x,y], type, degrees);
    }
  }

  function draw() {
    pendingFrame = 0;
    if (!width || !height || destroyed) return;
    const [x, y] = screenPoint([0,0]);
    base.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
    const blocked = [];
    for (const place of activePlaces) {
      const [px, py] = screenPoint(place.point);
      const node = markerNodes.get(place.id);
      node.style.left = px + "px";
      node.style.top = py + "px";
      node.hidden = px < -20 || py < -5 || px > width + 20 || py > height + 45;
      if (node.hidden) continue;
      // Pivot around the tip to keep neighboring numbers readable at low zoom.
      const positions = [[px, py - 24, 0], [px - 24, py, -90], [px + 24, py, 90]];
      const [x, y, tilt] = positions.find(([x, y]) =>
        x >= 15 && x <= width - 15 &&
        !blocked.some(([bx, by]) => Math.hypot(x - bx, y - by) < 30)
      ) ?? positions[0];
      node.style.setProperty("--tilt", tilt + "deg");
      blocked.push([x, y, 15, 15]);
    }
    if (userPoint) {
      const [ux,uy] = screenPoint(userPoint);
      dot.style.left = ux + "px"; dot.style.top = uy + "px";
      dot.hidden = ux < 0 || uy < 0 || ux > width || uy > height;
    }
    drawLabels(blocked);
    const worldY = (center[1] + sheet.origin[1] * 512) / WORLD;
    const latRadians = Math.atan(Math.sinh(Math.PI * (1 - 2 * worldY)));
    const metersPerPx = 40075016.69 * Math.cos(latRadians) / (WORLD * scale);
    const widths = [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10];
    const miles = widths.filter(v => v * 1609.344 / metersPerPx <= 85).pop() || widths[0];
    rulerText.textContent = miles + " mi";
    rulerLine.style.width = (miles * 1609.344 / metersPerPx) + "px";
    minus.disabled = scale <= minScale() + 0.001;
    plus.disabled = scale >= 3.799;
  }

  function resize() {
    const w = map.clientWidth, h = map.clientHeight;
    if (!w || !h || w === width && h === height) return;
    width = w; height = h;
    const dpr = Math.min(devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!userMoved) resetView();
    else { constrain(); requestDraw(); }
  }

  function updateSelection() {
    for (const [id, node] of markerNodes) node.setAttribute("aria-pressed", String(id === selectedId));
  }

  function setPlaces(places, cityName, position) {
    const nextCity = Object.keys(cities).find(name => name === cityName || cities[name].slug === cityName) || city;
    const changed = nextCity !== city || !initialized;
    const nextPoint = position ? project(position.lat, position.lng, cities[nextCity]) : null;
    const moved = nextPoint?.[0] !== userPoint?.[0] || nextPoint?.[1] !== userPoint?.[1];
    city = nextCity; sheet = cities[city]; initialized = true;
    if (changed) {
      base.src = localAsset("./maps/" + sheet.slug + ".svg");
      base.style.width = sheet.size[0] + "px"; base.style.height = sheet.size[1] + "px";
      labels = []; selectedId = null;
      const requestedCity = city;
      loadLabels(sheet.slug).then(data => {
        if (!destroyed && requestedCity === city) {
          labels = [...data.labels].sort((a, b) => Number(b[3] === "area") - Number(a[3] === "area"));
          requestDraw();
        }
      }).catch(() => {}); // The street sheet and café pins still work without labels.
    }
    userPoint = nextPoint;
    dot.hidden = !userPoint;
    activePlaces = places.filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng)).map(p => ({ ...p, point: project(p.lat, p.lng, sheet) }));
    const nextIds = new Set(activePlaces.map(p => p.id));
    const newResults = nextIds.size !== markerNodes.size || activePlaces.some(p => !markerNodes.has(p.id));
    for (const [id,node] of markerNodes) {
      if (!nextIds.has(id)) { node.remove(); markerNodes.delete(id); }
    }
    activePlaces.forEach((place, index) => {
      let pin = markerNodes.get(place.id);
      if (!pin) {
        pin = element("button", "coffee-carto-pin", markers);
        pin.type = "button";
        pin.innerHTML = pinShape + "<span></span>";
        pin.addEventListener("click", () => {
          select(place.id);
          onSelect?.(place.id);
        });
        markerNodes.set(place.id, pin);
      }
      pin.lastElementChild.textContent = place.mapNumber ?? index + 1;
      pin.setAttribute("aria-label", place.name);
      pin.title = place.name;
    });
    // Lay out pins from north to south, independent of directory sort order.
    activePlaces.sort((a, b) => a.point[1] - b.point[1]);
    if (!markerNodes.has(selectedId)) selectedId = null;
    updateSelection();
    if (changed || moved || newResults || !userMoved) resetView();
    else requestDraw();
  }

  function select(id) {
    selectedId = markerNodes.has(id) ? id : null;
    updateSelection();
    const place = activePlaces.find(p => p.id === selectedId);
    if (!place) return;
    const [px,py] = screenPoint(place.point);
    if (px < 20 || py < 46 || px > width - 20 || py > height - 20) {
      center = [...place.point];
      constrain(); requestDraw();
    }
  }

  function locate(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
    const point = project(lat, lng, sheet);
    if (point.some((v, i) => v < 0 || v > sheet.size[i])) return false;
    userPoint = point;
    center = [...point];
    userMoved = true;
    constrain(); requestDraw();
    return true;
  }

  map.addEventListener("keydown", event => {
    if (event.target !== map) return;
    const step = (event.shiftKey ? 160 : 52) / scale;
    switch (event.key) {
      case "ArrowUp": center[1] -= step; break;
      case "ArrowDown": center[1] += step; break;
      case "ArrowLeft": center[0] -= step; break;
      case "ArrowRight": center[0] += step; break;
      case "+": case "=": zoomAt(scale * Math.SQRT2); break;
      case "-": zoomAt(scale / Math.SQRT2); break;
      case "Home": resetView(); event.preventDefault(); return;
      default: return;
    }
    event.preventDefault(); userMoved = true; constrain(); requestDraw();
  });
  map.addEventListener("wheel", event => {
    if (!event.ctrlKey && !event.metaKey && document.activeElement !== map) return;
    event.preventDefault();
    const rect = map.getBoundingClientRect();
    const ticks = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    zoomAt(scale * Math.exp(-clamp(ticks, -180, 180) * 0.004), event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: false });

  function gesture() {
    const [a,b] = [...pointers.values()];
    if (!b) return [a[0],a[1],0];
    return [(a[0]+b[0])/2, (a[1]+b[1])/2, Math.hypot(a[0]-b[0], a[1]-b[1])];
  }
  map.addEventListener("pointerdown", event => {
    if (event.button !== 0 || event.target.closest("button,a") || pointers.size >= 2) return;
    map.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    map.classList.add("is-panning");
    map.focus({ preventScroll: true });
  });
  map.addEventListener("pointermove", event => {
    if (!pointers.has(event.pointerId)) return;
    const [x,y,distance] = gesture();
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    const [nx,ny,nd] = gesture(), rect = map.getBoundingClientRect();
    if (distance > 2 && nd > 2) zoomAt(scale * nd / distance, x - rect.left, y - rect.top);
    center[0] -= (nx - x) / scale;
    center[1] -= (ny - y) / scale;
    userMoved = true; constrain(); requestDraw();
  });
  function endPointer(event) {
    pointers.delete(event.pointerId);
    if (!pointers.size) map.classList.remove("is-panning");
  }
  map.addEventListener("pointerup", endPointer);
  map.addEventListener("pointercancel", endPointer);
  map.addEventListener("lostpointercapture", endPointer);
  const observer = new ResizeObserver(resize);
  observer.observe(map);
  resize();

  return { setPlaces, select, locate, destroy() {
    destroyed = true; observer.disconnect(); cancelAnimationFrame(pendingFrame); map.remove();
  } };
}
