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
  "Atlanta": { state: "GA", slug: "atlanta", origin: [2174, 3277], size: [1536, 1536], center: [33.77153, -84.38852] },
  "Austin": { state: "TX", slug: "austin", origin: [1870, 3370], size: [1536, 2048], center: [30.27514, -97.75037] },
  "Boston": { state: "MA", slug: "boston", origin: [2478, 3029], size: [1024, 1024], center: [42.35542, -71.058] },
  "Chicago": { state: "IL", slug: "chicago", origin: [2100, 3042], size: [1536, 2048], center: [41.90213, -87.64668] },
  "Dallas": { state: "TX", slug: "dallas", origin: [1893, 3303], size: [1024, 2048], center: [32.8099, -96.76866] },
  "Denver": { state: "CO", slug: "denver", origin: [1706, 3107], size: [1024, 2560], center: [39.73233, -104.9795] },
  "Detroit": { state: "MI", slug: "detroit", origin: [2205, 3030], size: [1024, 1024], center: [42.33474, -83.04821] },
  "Houston": { state: "TX", slug: "houston", origin: [1924, 3384], size: [1024, 1024], center: [29.80269, -95.40067] },
  "Miami": { state: "FL", slug: "miami", origin: [2270, 3487], size: [1024, 1024], center: [25.7999, -80.19926] },
  "Minneapolis": { state: "MN", slug: "minneapolis", origin: [1972, 2946], size: [1536, 1536], center: [44.97625, -93.27469] },
  "Nashville": { state: "TN", slug: "nashville", origin: [2120, 3210], size: [1536, 1536], center: [36.17488, -86.77089] },
  "Philadelphia": { state: "PA", slug: "philadelphia", origin: [2384, 3101], size: [1536, 1536], center: [39.95494, -75.15925] },
  "Phoenix": { state: "AZ", slug: "phoenix", origin: [1545, 3286], size: [1024, 1024], center: [33.46849, -112.07287] },
  "San Antonio": { state: "TX", slug: "san-antonio", origin: [1852, 3392], size: [1024, 1024], center: [29.50338, -98.57425] },
  "Seattle": { state: "WA", slug: "seattle", origin: [1311, 2859], size: [1536, 1536], center: [47.61926, -122.32347] },
  "St. Louis": { state: "MO", slug: "st-louis", origin: [2040, 3140], size: [1024, 1024], center: [38.65567, -90.30062] },
  "Washington": { state: "DC", slug: "washington", origin: [2342, 3133], size: [1536, 1024], center: [38.9036, -77.01772] },
  "New York": { state: "NY", slug: "new-york", origin: [2410, 3075], size: [3072, 4096], center: [40.731, -73.98] },
};

export function project(lat, lng, sheet) {
  const radians = Math.max(-85, Math.min(85, lat)) * Math.PI / 180;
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

export function sheetFor(city) {
  return cities[city];
}

export function resolveCity(name) {
  return Object.keys(cities).find(city => city === name || cities[city].slug === name);
}

export function metersPerPixel(sheet, y, scale) {
  const worldY = (y + sheet.origin[1] * 512) / WORLD;
  const latRadians = Math.atan(Math.sinh(Math.PI * (1 - 2 * worldY)));
  return 40075016.69 * Math.cos(latRadians) / (WORLD * scale);
}
