# Good Grounds

Good Grounds is a guide to specialty coffee for desktop and mobile. It covers cafés across the United States, most of them in California, and lets you save the places you want to visit. Each entry links to the business so that you can confirm current hours and offerings before a trip.

<!-- garden:coverage -->
The [directory](public/data/cafes.json) covers **194 cafés in 82 cities** with 78 offline street maps. California accounts for 132 locations in 63 cities, including 37 in the Bay Area.
<!-- /garden:coverage -->

The [release notes](docs/RELEASE_NOTES.md) record changes, test results and review checklists.

## Read the handbook

The handbook explains how the guide is made and how the app works. [Start the app](#run-on-desktop), then open **About → Read the handbook** or visit [the local handbook](http://127.0.0.1:8765/docs/index.html). The chapters work offline once the app has finished caching. The single-file export omits them.

1. [How cafés are selected](public/docs/index.html) follows one Temple café from a map pin to a published listing, and lets you inspect the sources, tags and review date of any café.
2. [How cafés are ranked](public/docs/discovery.html) lets you try the app’s ranking code without changing your preferences.
3. [Designing the guide](public/docs/design.html) explains the interface and how it adapts to small screens.
4. [Architecture and offline use](public/docs/architecture.html) traces the data through the code and explains how to test an update.

## Find a café

### Choose a location

Select the city name to change it. An individual city includes a map, while **All cities**, **California** and **Bay Area, CA** show wider lists. The guide remembers your last choice.

**Near me** lists cafés within two miles, closest first. If there are none, **Show the nearest** sorts the whole guide by distance. Select **Update** to refresh your location, which is held in memory only while the page is open.

### Search and filter

Search accepts names, places, tags and tasting notes in any order, such as `pandan San Jose` or `Sacramento pour over`. Press `/` to move to the search field. If a city has no match, **Search all cities** keeps your query and filters.

Results must match every filter you select, and the button shows how many cafés will appear. **Any sign of specialty coffee** requires at least one tag that describes how a café sources, roasts or brews. **Multi-roaster** covers cafés that describe serving several roasters. Tags help with discovery and do not certify quality.

The **For you** sort order lists cafés that match **Edit my taste** first. Cafés that share specialty traits with your saved places come next, followed by any others with a specialty trait. Closer cafés win ties when your location is available.

### Save cafés and keep notes

Select a café to see directions, its website, what to try, and fields for your own visit and notes. Entries save as you type and also bookmark the café. Directions open Apple Maps on iPhone and iPad, and Google Maps on other devices.

**Saved** holds your bookmarks and can be narrowed to **Want to try** or **Visited**. It includes a map when the cafés listed are all in one city. Removing a bookmark hides the café but keeps its visit and note on the device. However, a community café is not in the directory, and because of this the guide asks before removing one that has a visit or note. A note holds up to 1,000 characters.

Saved data belongs to one browser and one web address. To move it, open **Saved → Back up or restore** and create a backup file, then restore that file in the new location. Restoring adds missing cafés, visits and notes, and keeps the note already on the device if both have one. If the browser cannot store the whole backup, nothing is changed. The file is not encrypted, so anyone who has it can read your notes.

Browser tabs and an installed app that share the same storage show each other’s changes. Safari deletes a site’s saved data [after seven days of Safari use in which you do not interact with the site](https://webkit.org/tracking-prevention/#7-day-cap-on-all-script-writeable-storage). Since Home Screen apps are exempt, it is best to install the guide or to keep a recent backup.

### Search OpenStreetMap

**Search OpenStreetMap** is an optional search below the Near me results. The browser sends a point rounded to two decimal places to `overpass-api.de`, then filters locally using the exact location. Community data comes from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the ODbL, and coverage varies. Saved community listings are snapshots kept in the browser.

## Collect candidates for editorial review

With Node.js 22.12 or newer, run one bounded search around a point of interest. The first example contacts the public Overpass API, while the second processes an existing Overpass JSON export offline.

```sh
node tools/discover.mjs 45.523 -122.643
node tools/discover.mjs 45.523 -122.643 /path/to/overpass.json
```

The command prints candidates and their sources without editing the directory. It skips duplicate map IDs and likely repeats with the same normalized name or address within 0.08 miles. Before adding a candidate, check it against the business’s own information. Confirm that the branch fits a bundled map and review any OpenStreetMap attribution and licensing requirements before redistribution. The public endpoint may be unavailable or rate limited.

## Open a single file

Open the exported **Good-Grounds-Offline.html** in a current browser. The file contains the guide, maps and font as they were on the day of export, so run the command below whenever you need an updated copy. A viewer with JavaScript disabled can still display an alphabetical list of cafés by city.

From the project root, use Python 3.11 or newer. Choose a new output filename outside `public/` each time.

```sh
python3 tools/export-guide.py Good-Grounds-Offline.html
python3 -m unittest discover -s tests
```

Some mobile viewers restrict local HTML, so use the served version below for installation. Location and storage permissions vary for local files, and bookmarks can be specific to the file path and browser. Websites, directions and community search require a connection.

## Run on desktop

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), then run from this repository:

```sh
uv run --locked app.py
```

This creates a project-local, ignored virtual environment using the committed [uv.lock](uv.lock). The app uses Python 3.11 or newer and standard browser APIs. It runs without third-party runtime packages, a JavaScript build step, accounts or map API keys.

The launcher opens a standalone app window in a supported Chromium browser if available, otherwise a tab in your default browser. It serves the guide at **http://127.0.0.1:8765/**. Keep the terminal running while you use the local app, and press Ctrl+C to stop the server. If your browser offers an **Install** action, you can use it to add a launcher icon.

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

Installation and offline use on a phone require HTTPS. Ordinary HTTP on a local network is suitable for a preview, but browsers do not allow service workers or device location there. Refresh the offline release, then serve the contents of [public/](public/) from any HTTPS static host:

```sh
uv run --locked app.py --prepare-static
```

Open the HTTPS address in Safari on iOS (**Share → Add to Home Screen**) or Chrome on Android (**Install app** or **Add to Home screen**). On an iPhone, the **Add to Home Screen** link at the bottom of the list shows these steps. Install the app before saving cafés on iOS, because the Home Screen app keeps its own bookmarks and notes, separate from Safari. A backup file can move any you have already saved.

To host with GitHub Pages, set **Settings → Pages → Source** to **GitHub Actions**, then run **Publish guide** from the Actions tab. The [publishing workflow](.github/workflows/pages.yml) only runs when started by hand. **The published site is normally public even when the repository is private.** Pages also requires a paid GitHub plan for a private repository. Without one, upload the `public/` folder to another HTTPS static host.

Good Grounds installs as a Home Screen web app and is not available from the App Store. An App Store or TestFlight version would need a native wrapper, a Mac or cloud Mac build with Xcode, a paid Apple Developer account and Apple’s review.

## Offline and updates

Open the app or any handbook chapter online over HTTPS or localhost. Once the service worker finishes installing, the app, handbook, directory, local maps and font are cached together. Bookmarks to `/docs/` and individual chapters also work offline, including those with query parameters. Community search, café websites, and directions need a connection. Check hours and availability with each business.

The [launcher](app.py) regenerates [the precache manifest](public/precache.js) on startup. The manifest lists every file that the service worker caches, with a hash of their contents as the release ID. After editing the frontend or directory, rerun `--prepare-static` **before distributing the static files**, and close other app windows so the browser can activate the new release. Keep the files together when serving from a subdirectory.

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

After reviewing the changes, update `public/data/cafes.json`, run the checks again, and refresh the precache manifest with `uv run --locked app.py --prepare-static`. Include the changes and any unresolved questions in the release notes.

## Design and documentation

Read the [engineering rules](AGENTS.md) and the [architecture chapter](public/docs/architecture.html) before making changes. The repository is organized as follows:

- `app.py` starts the guide locally and refreshes the precache manifest.
- `public/` is the website, and everything in it is published. `js/` and `css/` hold the interface, `data/` and `maps/` hold the directory and the street maps, and `docs/` holds the handbook. `sw.js` and `precache.js` stay at the top so that offline use covers the whole site.
- `tools/` checks, collects and exports data.
- `tests/` holds the Node, Python and browser tests.
- `docs/` holds the release notes.

A script derives the marked coverage text in the README and handbook from validated listings, checks local links and refreshes the precache manifest. It requires Node.js 22.12 or newer and Python 3.11 or newer.

```sh
node tools/garden.mjs --write
node tools/garden.mjs --check
```

If you have no existing hook manager, enable the [pre-commit hook](.github/hooks/pre-commit) in a new checkout with `git config --local core.hooksPath .github/hooks`. Review and stage any refreshed files before retrying a commit. The hook works from a temporary copy of the staged files and leaves unstaged edits untouched. GitHub Actions runs read-only checks on pushes and pull requests. Neither the hook nor GitHub Actions approves release notes.

## Verify locally

Start the server and open the guide. Switch cities, select a map marker and save a café, then reload to check that the saved place persists. In a browser with service-worker support, wait for the worker to become active, switch the network to offline in Developer Tools, then reload. The directory and maps should still be usable.

### Browser smoke tests

With the server running, open a second terminal in the repository. The optional [browser tests](tests/browser_smoke.py) use Python Playwright and Chromium. With Chromium installed on your PATH, run the following command. Set `CHROMIUM_PATH` to the browser executable if needed.

```sh
uv run --no-project --with playwright python tests/browser_smoke.py
```

Pass a different localhost or HTTPS URL as the last argument if needed. The tests first open the handbook directly and confirm that it leads into the app offline. They then use fresh browser profiles at three screen widths to check the handbook examples, map loading, service worker caching, city selection, keyboard controls, search, filters, bookmarks, notes and simulated location requests offline. Separate checks move a backup to a new profile, reject one that does not fit, save from two windows at once, look for the warnings about full notes and community cafés, and open the app with an iPhone profile.

## Contributing and reuse

The [contributor guide](.github/CONTRIBUTING.md) covers local checks, test data and the review of third-party material. See the [security policy](.github/SECURITY.md) to report a vulnerability privately.

Licensing is pending a rights review. This repository does not yet grant an open-source license. Existing third-party terms still apply.
