# Good Grounds

[![Python 3.11+](https://img.shields.io/badge/python-3.11%2B-0f766e)](app.py)
[![JavaScript](https://img.shields.io/badge/client-JavaScript-6d28d9)](public/js)
[![Offline guide](https://img.shields.io/badge/maps-offline-59636e)](docs/USAGE.md)

**Find specialty cafés, compare tasting notes and save places to visit.**

Search by city, coffee style or a detail like “pandan.” The browser searches a bundled directory and draws pins on offline street maps. Your bookmarks and notes stay in your browser profile.

<!-- garden:coverage -->
The [directory](public/data/cafes.json) covers **194 cafés in 82 cities** with 78 offline street maps. California accounts for 132 locations in 63 cities, including 37 in the Bay Area.
<!-- /garden:coverage -->

![Good Grounds caches its files for offline use, searches cafés in the browser and shows matching cards and city map pins. Notes and bookmarks stay in separate browser storage.](docs/images/how-it-works.svg)

- [Quick start](#quick-start) · Try a search or read the [user guide](docs/USAGE.md).
- [How it works](#how-it-works) · Trace a query through the [browser app](public/docs/architecture.html).
- [Design and documentation](#design-and-documentation) · Run search on its own and [verify changes](#verify-locally).

## Quick Start

Use Python 3.11 or newer. The app needs no third-party runtime packages, build step or API keys.

```sh
git clone https://github.com/noahruiz416/get-good-coffee.git
cd get-good-coffee
python3 app.py --no-open
```

Open [the guide](http://127.0.0.1:8765/) and search for `Dart Coffee Co.`. A first visit starts in **All cities**. If the guide remembers a different city, tap its name and select **All cities** to keep your search and widen the results. For a map, tap **All cities**, choose **Santa Barbara** and select the map icon if the map is hidden.

Press Ctrl+C to stop the server. To launch a browser automatically, use `python3 app.py` or [uv](https://docs.astral.sh/uv/) with `uv run --locked app.py`.

> [!IMPORTANT]
> Bookmarks and notes live in one browser profile at one address and port. Use **Saved → Back up or restore** before moving. Backup files contain plain text.

## How It Works

1. **Load the guide.** [The app](public/js/app.js) reads [cafes.json](public/data/cafes.json) and [checks the directory](public/js/directory.js). The [service worker](public/sw.js) caches the guide for offline visits.
2. **Follow a query.** For `Dart Coffee Co.`, [searchCafes](public/js/discovery.js) can match “Co.” in the name. Search for `CO` alone to filter by Colorado. The list and [map](public/js/map.js) use the same search results.
3. **Save a place.** [Preferences](public/js/preferences.js) store personal data separately from the guide. Keep a café’s ID stable when editing its name so existing bookmarks still point to it.


## Design and documentation

| To change | Start here |
| --- | --- |
| Search, distance and recommendations | [Discovery](public/js/discovery.js) · [Tests](tests/discovery.test.mjs) |
| Directory validation and map coverage | [Directory](public/js/directory.js) · [Geography](public/js/geography.js) |
| Bookmarks, visits and backups | [Preferences](public/js/preferences.js) · [Journal](public/js/journal.js) |
| Browser interactions and layout | [App](public/js/app.js) · [Styles](public/css) |
| Offline updates | [Service worker](public/sw.js) · [Manifest generator](app.py) |

To explore the search logic without a browser, run this from the project root with Node.js 22.12 or newer.

```sh
node --input-type=module <<'JS'
import cafes from "./public/data/cafes.json" with { type: "json" };
import { searchCafes } from "./public/js/discovery.js";

const matches = searchCafes(cafes, { query: "pandan San Jose" });
console.table(matches.map(({ name, city }) => ({ name, city })));
JS
```

The [local handbook](http://127.0.0.1:8765/docs/) includes an interactive ranking example and the editorial process. See the [engineering rules](AGENTS.md) before editing.

## Verify locally

Run these checks with Node.js 22.12+ and Python 3.11+. After changing `public/`, first run `node tools/garden.mjs --write` to update the coverage text and offline manifest. Review the generated diff.

```sh
node tools/check-data.mjs
node --test
python3 -m unittest discover -s tests
node tools/garden.mjs --check
```

<details>
<summary>Browser smoke tests and pre-commit hook</summary>

Start the server and open the guide. Switch cities, select a map marker and save a café, then reload to check that the saved place persists. In a browser with service-worker support, wait for the worker to become active, switch the network to offline in Developer Tools, then reload. The directory and maps should still be usable.

### Browser smoke tests

With the server running, open a second terminal in the repository. The optional [browser tests](tests/browser_smoke.py) use Python Playwright and Chromium. With Chromium installed on your PATH, run the following command. Set `CHROMIUM_PATH` to the browser executable if needed.

```sh
uv run --no-project --with playwright python tests/browser_smoke.py
```

Pass a different localhost or HTTPS URL as the last argument if needed. The tests first open the handbook directly and confirm that it leads into the app offline. They then use fresh browser profiles at three screen widths to check the handbook examples, map loading, service worker caching, city selection, keyboard controls, search, filters, bookmarks, notes and simulated location requests offline. Separate checks move a backup to a new profile, reject one that does not fit, save from two windows at once, look for the warnings about full notes and community cafés, and open the app with an iPhone profile.

If you have no existing hook manager, enable the [pre-commit hook](.github/hooks/pre-commit) in a new checkout with `git config --local core.hooksPath .github/hooks`. Review and stage any refreshed files before retrying a commit. The hook works from a temporary copy of the staged files and leaves unstaged edits untouched. GitHub Actions runs read-only checks on pushes and pull requests. Neither the hook nor GitHub Actions approves release notes.

</details>

## Delivery and data

<details>
<summary>Use on a phone</summary>

## Use on a phone

For a quick preview on the same trusted Wi-Fi network:

```sh
python3 app.py --lan --no-open
```

On your phone, open `http://<your-computer-LAN-IP>:8765/`. The default launcher only listens on your computer. The `--lan` option enables network access.

Installation and offline use on a phone require HTTPS. Ordinary HTTP on a local network is suitable for a preview, but browsers do not allow service workers or device location there. Refresh the offline release, then serve the contents of [public/](public/) from any HTTPS static host:

```sh
python3 app.py --prepare-static
```

Open the HTTPS address in Safari on iOS (**Share → Add to Home Screen**) or Chrome on Android (**Install app** or **Add to Home screen**). On an iPhone, the **Add to Home Screen** link at the bottom of the list shows these steps. Install the app before saving cafés on iOS, because the Home Screen app keeps its own bookmarks and notes, separate from Safari. A backup file can move any you have already saved.

To host with GitHub Pages, set **Settings → Pages → Source** to **GitHub Actions**, then run **Publish guide** from the Actions tab. The [publishing workflow](.github/workflows/pages.yml) only runs when started by hand. **The published site is normally public even when the repository is private.** Pages also requires a paid GitHub plan for a private repository. Without one, upload the `public/` folder to another HTTPS static host.

Good Grounds installs as a Home Screen web app and is not available from the App Store. An App Store or TestFlight version would need a native wrapper, a Mac or cloud Mac build with Xcode, a paid Apple Developer account and Apple’s review.

</details>

<details>
<summary>Open a single file</summary>

## Open a single file

Open the exported **Good-Grounds-Offline.html** in a current browser. The file contains the guide, maps and font as they were on the day of export, so run the command below whenever you need an updated copy. A viewer with JavaScript disabled can still display an alphabetical list of cafés by city.

From the project root, use Python 3.11 or newer. Choose a new output filename outside `public/` each time.

```sh
python3 tools/export-guide.py Good-Grounds-Offline.html
```

Some mobile viewers restrict local HTML, so use the served version for installation. Location and storage permissions vary for local files, and bookmarks can be specific to the file path and browser. Websites, directions and community search require a connection.

</details>

<details>
<summary>Offline and updates</summary>

## Offline and updates

Open the app or any handbook chapter online over HTTPS or localhost. Once the service worker finishes installing, the app, handbook, directory, local maps and font are cached together. Bookmarks to `/docs/` and individual chapters also work offline, including those with query parameters. Community search, café websites, and directions need a connection. Check hours and availability with each business.

The [launcher](app.py) regenerates [the precache manifest](public/precache.js) on startup. The manifest lists every file that the service worker caches, with a hash of their contents as the release ID. After editing the frontend or directory, rerun `--prepare-static` **before distributing the static files**, and close other app windows so the browser can activate the new release. Keep the files together when serving from a subdirectory.

</details>

<details>
<summary>Review café data</summary>

## Review café data

The guide reads [cafes.json](public/data/cafes.json). Keep each location’s `id` stable so bookmarks survive changes. Check the address, pin, tags, and recommendations against the business’s own sources before changing `checkedOn`. Use a calendar date in `YYYY-MM-DD` format. The app flags entries after 90 days and dates in the future.

The additions in iterations 4, 6, 7, 8 and 11 use café points and street maps from [OpenFreeMap](https://openfreemap.org/) planet snapshot `20261122_124456_pt`, using [OpenMapTiles](https://openmaptiles.org/) and © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Pins are rounded to six decimal places from the zoom 14 place data. The street maps use zoom 13 and include shared coverage for Oakland and Berkeley, Menlo Park and Palo Alto, and the group of San Jose, Santa Clara and Campbell. Map coverage checks only confirm that a point fits on its map. The café’s address determines the city.

To review edits, make a copy of the full directory outside `public/`. Run these optional checks with Node.js 22.12 or newer. They use built-in modules and work offline.

```sh
node tools/check-data.mjs
node tools/check-data.mjs /path/to/draft.json
node --test
```

The first command checks the bundled directory. The second checks a proposed replacement and prints additions, field changes, and removed IDs without writing files. An invalid directory produces a nonzero exit code. Review reminders are advisory. A pin inside the city map can still be on the wrong block, and a well-formed link may be out of date.

After reviewing the changes, update `public/data/cafes.json`, run the checks again, and refresh the precache manifest with `python3 app.py --prepare-static`. Include the changes and any unresolved questions in the release notes.

</details>

<details>
<summary>Collect candidates for editorial review</summary>

## Collect candidates for editorial review

With Node.js 22.12 or newer, run one bounded search around a point of interest. The first example contacts the public Overpass API, while the second processes an existing Overpass JSON export offline.

```sh
node tools/discover.mjs 45.523 -122.643
node tools/discover.mjs 45.523 -122.643 /path/to/overpass.json
```

The command prints candidates and their sources without editing the directory. It skips duplicate map IDs and likely repeats with the same normalized name or address within 0.08 miles. Before adding a candidate, check it against the business’s own information. Confirm that the branch fits a bundled map and review any OpenStreetMap attribution and licensing requirements before redistribution. The public endpoint may be unavailable or rate limited.

</details>

## Contributing and reuse

The [contributor guide](.github/CONTRIBUTING.md) covers local checks, test data and the review of third-party material. See the [security policy](.github/SECURITY.md) to report a vulnerability privately.

Licensing is pending a rights review. This repository does not yet grant an open-source license. Existing third-party terms still apply.
