# Good Grounds

A desktop and mobile field guide to specialty coffee. Browse cafés across California and in Portland and New York, then save places you want to visit. Café entries link to the business, so you can check current hours and offerings before a trip.

The [directory](public/data/cafes.json) covers **108 cafés in 47 cities**. California accounts for 95 locations in 45 cities, including 27 in the Bay Area. Portland has eight and New York has five.

See [release notes](RELEASE_NOTES.md) for changes, test results, and review checklists.

## Find a café

- **Tap the city name** to change it. Choose a city for its map, or **All cities**, **California** or **Bay Area, CA** for a wider list. The guide remembers your last choice.
- **Search** names, places, tags and tasting notes in any order, like `pandan San Jose` or `Sacramento pour over`. Press `/` to jump to it. If a city has no match, **Search all cities** keeps your query and filters.
- **Near me** lists cafés within two miles, closest first. If there are none, **Show the nearest** sorts the whole guide by distance. Your location stays in memory while the page is open.
- **Filters** requires every option you tick. The button shows how many cafés you’ll get. **Any sign of specialty coffee** needs at least one tag that describes how a café sources, roasts or brews. Tags are a discovery aid and don’t certify quality. **Multi-roaster** covers cafés that describe serving several roasters.
- **For you**, in the sort menu, puts cafés matching **Edit my taste** first, then those sharing specialty traits with your saved cafés, then any with a specialty trait. Closer cafés win ties when location is available.
- **Tap a café** for directions, its website, what to try, and your own visit and notes. These save as you type and bookmark the café. Directions open Apple Maps on iPhone and iPad and Google Maps elsewhere.
- **Saved** holds your bookmarks, split into **Want to try** and **Been there**. It shows a map when the cafés listed are all in one city. Removing a bookmark hides the café but keeps its visit and note on the device.
- **Search OpenStreetMap**, below the Near me results, is optional. The browser sends a point rounded to two decimal places to `overpass-api.de`, then filters locally using the exact location. Community data comes from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the ODbL. Coverage varies. Saved community listings are snapshots kept in the browser.

## Collect candidates for editorial review

With Node.js 22.12 or newer, run one bounded search around a point of interest. The first example contacts the public Overpass API. The second processes an existing Overpass JSON export offline.

```sh
node tools/discover.mjs 45.523 -122.643
node tools/discover.mjs 45.523 -122.643 /path/to/overpass.json
```

The command prints candidates and their sources without editing the directory. It skips duplicate map IDs and likely repeats with the same normalized name or address within 0.08 miles. Check each candidate against the business’s own information before adding it. Confirm that the branch fits a bundled map and review any OpenStreetMap attribution and licensing requirements before redistribution. The public endpoint may be unavailable or rate limited.

## Open a single file

Open the exported **Good-Grounds-Offline.html** in a current browser. Build it with the command below whenever you want an updated copy. It contains the guide, maps and font. A viewer with JavaScript disabled can still display an alphabetical list of cafés by city. The portable copy reflects the directory on the day it was exported.

From the project root, use Python 3.11 or newer. Choose a new output filename outside `public/` each time.

```sh
python3 tools/export-guide.py Good-Grounds-Offline.html
python3 -m unittest discover -s tests
```

Some mobile viewers restrict local HTML. Use the served version below for installation. Location and browser storage permissions vary for local files. Bookmarks can be specific to the file path and browser. Websites, directions and community search require a connection.

## Run on desktop

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), then run from this repository:

```sh
uv run --locked app.py
```

This creates a project-local, ignored virtual environment using the committed [uv.lock](uv.lock). The app uses Python 3.11 or newer and standard browser APIs. It runs without third-party runtime packages, a JavaScript build step, accounts or map API keys.

The launcher opens a standalone app window in a supported Chromium browser if available, otherwise a tab in your default browser. It serves the guide at **http://127.0.0.1:8765/**. Keep the terminal running while using the local app. Press Ctrl+C to stop the server. For a launcher icon, use your browser's **Install** action if offered.

To start just the server, or choose another port:

```sh
uv run --locked app.py --no-open
uv run --locked app.py --no-open --port 8780
```

Saved places, visits, notes, preferences and the last manual Explore location stay in the browser profile on this device. Use the same address and port when you return.

## Use on a phone

For a quick preview on the same trusted Wi-Fi network:

```sh
uv run --locked app.py --lan --no-open
```

On your phone, open `http://<your-computer-LAN-IP>:8765/`. The default launcher only listens on your computer. The `--lan` option enables network access.

**For installation and offline use on mobile, use HTTPS.** Refresh the offline release and serve the contents of [public/](public/) on any HTTPS static host:

```sh
uv run --locked app.py --prepare-static
```

Open the HTTPS address in Safari on iOS (**Share → Add to Home Screen**) or Chrome on Android (**Install app** or **Add to Home screen**). On an iPhone, **Add to Home Screen** at the bottom of the list shows these steps. On iOS, install before saving cafés: the Home Screen app keeps its own bookmarks and notes, separate from Safari.

To host with GitHub Pages, merge [the publishing workflow](.github/workflows/pages.yml) to `main`, set **Settings → Pages → Source** to **GitHub Actions**, then run **Publish guide** from the Actions tab. It never runs by itself. **The published site is normally public even when the repository is private**, and Pages on a private repository needs a paid GitHub plan. Without one, upload the `public/` folder to another HTTPS static host.

This is a Home Screen web app, not an App Store download. An App Store or TestFlight version would need a native wrapper, a Mac or cloud Mac build with Xcode, a paid Apple Developer account and Apple’s review.

 Ordinary LAN HTTP is suitable for preview but is not a secure context for a service worker or device location.

## Offline and updates

After a complete online load and service-worker installation, the app shell, directory, and local maps packaged in [public/](public/) are cached together. Community search, café websites, and directions need a connection. Check hours and availability with each business.

The [launcher](app.py) refreshes [the offline inventory](public/precache.js) on startup. After editing the frontend or directory, rerun `--prepare-static` **before distributing the static files**, and close other app windows so the browser can activate the new release. Keep the files together when serving from a subdirectory.

## Review café data

The guide reads [cafes.json](public/data/cafes.json). Keep each location’s `id` stable so bookmarks survive changes. Check the address, pin, tags, and recommendations against the business’s own sources before changing `checkedOn`. Use a calendar date in `YYYY-MM-DD` format. The app flags entries after 90 days and dates in the future.

The California additions in iterations 4, 6 and 7 use café points and street maps from [OpenFreeMap](https://openfreemap.org/) planet snapshot `20261122_124456_pt`, using [OpenMapTiles](https://openmaptiles.org/) and © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Pins are rounded to six decimal places from the zoom 14 place data. The street maps use zoom 13. The 43 street maps include shared coverage for Oakland and Berkeley, Menlo Park and Palo Alto, and the group of San Jose, Santa Clara and Campbell. Map coverage checks only confirm that a point fits on its map. The café’s address determines the city.

To review edits, make a copy of the full directory outside `public/`. Run these optional checks with Node.js 22.12 or newer. They use built-in modules and work offline.

```sh
node tools/check-data.mjs
node tools/check-data.mjs /path/to/draft.json
node --test
```

The first command checks the bundled directory. The second checks a proposed replacement and prints additions, field changes, and removed IDs without writing files. An invalid directory produces a nonzero exit code. Review reminders are advisory. A pin inside the city map can still be on the wrong block, and a well-formed link may be out of date.

After reviewing the changes, update `public/data/cafes.json`, run the checks again, and refresh the offline inventory with `uv run --locked app.py --prepare-static`. Include the changes and any unresolved questions in the release notes.

## Verify locally

Start the server, open the guide, switch cities, select a map marker, and save a café. Reload to check that the saved place persists. In a browser with service-worker support, wait for the worker to become active, switch the network to offline in Developer Tools, then reload. The directory and maps should still be usable.

### Browser smoke tests

With the server running, open a second terminal in the repository. The optional [browser tests](tests/browser_smoke.py) use Python Playwright and Chromium. With Chromium installed on your PATH, run the following command. Set `CHROMIUM_PATH` to the browser executable if needed.

```sh
uv run --no-project --with playwright python tests/browser_smoke.py
```

Pass a different localhost or HTTPS URL as the last argument if needed. The tests start with fresh browser profiles, then switch offline to check map loading, service worker caching, city selection, keyboard controls, search, filters, bookmarks and simulated location requests at three screen widths.
