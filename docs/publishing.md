# Maintaining Good Grounds

Run these commands from the repository root. For local use, follow the [quick start](../README.md#quick-start).

## Publish over HTTPS

```sh
python3 app.py --prepare-static
```

Serve the contents of [public/](../public/) together on an HTTPS host. Keep the directory structure intact, including when serving under a subdirectory. The launcher also refreshes [precache.js](../public/precache.js) each time it starts. The release ID changes when a cached file changes.

For GitHub Pages, set **Settings → Pages → Source** to **GitHub Actions**. Run [Publish guide](../.github/workflows/pages.yml) manually in Actions. Check visibility first. A Pages site can be public even when its repository is private, and private repositories may require a paid plan.

After deploying, close every open guide and handbook window so the new worker can activate. Reopen the guide and check the offline status. Try a bookmarked handbook chapter with the network disabled.

The phone version installs from a browser. Distribution through the App Store or TestFlight would require a native wrapper, Xcode, a paid Apple Developer account and Apple review.

## Browser smoke tests

Run the server in one terminal and the following command in another. Install Chromium on your PATH or set `CHROMIUM_PATH` to the executable.

```sh
uv run --no-project --with playwright python tests/browser_smoke.py
```

The [suite](../tests/browser_smoke.py) accepts an optional localhost or HTTPS URL. It checks offline navigation from the handbook, search and maps at three widths, and personal data across tabs and browser profiles. It also tests failed restores and emulates an iPhone.

## Run a query

Use Node.js 22.12 or later to test search without starting the server.

```sh
node --input-type=module <<'JS'
import cafes from "./public/data/cafes.json" with { type: "json" };
import { searchCafes } from "./public/js/discovery.js";

const matches = searchCafes(cafes, { query: "pandan San Jose" });
console.table(matches.map(({ name, city }) => ({ name, city })));
JS
```

## Review café data

The guide reads [cafes.json](../public/data/cafes.json). Keep each location’s `id` stable so bookmarks survive changes. Check the address, pin, tags, and recommendations against the business’s own sources before changing `checkedOn`. Use a calendar date in `YYYY-MM-DD` format. The app flags entries after 90 days and dates in the future.

The café points and street maps added in releases 4, 6, 7, 8 and 11 come from [OpenFreeMap](https://openfreemap.org/) planet snapshot `20261122_124456_pt`, using [OpenMapTiles](https://openmaptiles.org/) and © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Pins are rounded to six decimal places from the zoom 14 place data. The street maps use zoom 13 and include shared coverage for Oakland and Berkeley, Menlo Park and Palo Alto, and the group of San Jose, Santa Clara and Campbell. Map coverage checks only confirm that a point fits on its map. Use the street address to assign the city.

To review edits, make a copy of the full directory outside `public/`. Run these optional checks with Node.js 22.12 or newer. They use built-in modules and work offline.

```sh
node tools/check-data.mjs
node tools/check-data.mjs /path/to/draft.json
node --test
```

Compare the current directory with the draft. The checker reports additions, field changes and removed IDs without writing files. Invalid data fails the check. Review reminders are advisory. Check each pin by hand. A point can fall inside the map and still be on the wrong block.

After review, update `public/data/cafes.json`, run `node tools/garden.mjs --write` and repeat the checks. Include the changes and any unresolved questions in the release notes.

## Collect candidates for editorial review

Use Node.js 22.12 or later. The first command searches near a point in Portland through the public Overpass API. The second reads a saved response offline.

```sh
node tools/discover.mjs 45.523 -122.643
node tools/discover.mjs 45.523 -122.643 /path/to/overpass.json
```

The command prints candidates and their sources without editing the directory. It skips duplicate map IDs and likely repeats with the same normalized name or address within 0.08 miles. Before adding a candidate, check it against the business’s own information. Confirm that the branch fits a bundled map and review any OpenStreetMap attribution and licensing requirements before redistribution. The public endpoint may be unavailable or rate limited.
