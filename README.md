# Good Grounds

[![Version](https://img.shields.io/badge/dynamic/toml?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnoahruiz416%2Fget-good-coffee%2Fmain%2Fpyproject.toml&query=%24.project.version&label=version&color=59636e)](docs/RELEASE_NOTES.md)
[![Python 3.11+](https://img.shields.io/badge/python-3.11%2B-0f766e)](pyproject.toml)

Good Grounds is a café directory you can use offline. Search for a drink or a tasting note, pick a city to see its map, and keep a list of places to try.

<!-- garden:coverage -->
The [directory](public/data/cafes.json) covers **194 cafés in 82 cities** with 78 offline street maps. California accounts for 132 locations in 63 cities, including 37 in the Bay Area.
<!-- /garden:coverage -->

## Quick start

You'll need Git and Python 3.11 or newer. The server uses the Python standard library.

```sh
git clone https://github.com/noahruiz416/get-good-coffee.git
cd get-good-coffee
python3 app.py --no-open
```

Open [127.0.0.1:8765](http://127.0.0.1:8765/) and try `pandan San Jose`. Open Academic Coffee to see what to order. Write a note or enter a visit date to add it to **Saved**.

New visitors start in **All cities**. The guide remembers your last city. If a search comes up empty, choose **All cities** to widen it. To see pins, pick a city such as Santa Barbara and open the map.

Press Ctrl+C to stop the server. Omit `--no-open` to launch a browser automatically, or run `uv run --locked app.py` with [uv](https://docs.astral.sh/uv/).

[Search and filters](docs/USAGE.md#find-a-café) · [Back up your notes](docs/USAGE.md#save-cafés-and-keep-notes) · [Local handbook](http://127.0.0.1:8765/docs/)

## Offline and updates

On localhost or HTTPS, wait for **Ready offline** before disconnecting. The browser keeps a copy of the directory, maps, handbook and fonts. Directions, café websites and the optional OpenStreetMap search still need a connection.

Your bookmarks and notes belong to one browser profile, address and port. Before changing any of those, use **Saved → Back up or restore**. Anyone with the backup file can read your notes.

### Use on a phone

For a preview on trusted Wi-Fi, run `python3 app.py --lan --no-open` and open `http://<your-computer-LAN-IP>:8765/` on your phone. Anyone on that network can reach the guide. Browsers restrict offline installation and location access over plain HTTP on a LAN.

For regular use, [host the guide over HTTPS](docs/publishing.md). In Safari, choose **Share → Add to Home Screen**. In Chrome on Android, choose **Install app** or **Add to Home screen**. On iPhone, Safari and the installed app keep separate bookmarks. Install first or move your notes with a backup.

### Open a single file

```sh
python3 tools/export-guide.py Good-Grounds-Offline.html
```

Open the file in a browser. It includes the directory, maps and font from the day you exported it. Use a new filename outside `public/` for each export. Some phone viewers restrict JavaScript, location or storage in local files. With JavaScript disabled you still get an alphabetical directory by city.

## How it works

![Good Grounds caches its files for offline use, searches cafés in the browser and shows matching cards and city map pins. Notes and bookmarks stay in separate browser storage.](docs/images/how-it-works.svg)

Try `Dart Coffee Co.` and then `CO`. The first query matches the café in Santa Barbara. The second filters by state. See the matching rules in [discovery.js](public/js/discovery.js).

## Design and documentation

| To change | Start here |
| --- | --- |
| Search, distance and recommendations | [Discovery](public/js/discovery.js) · [Tests](tests/discovery.test.mjs) |
| Directory validation and map coverage | [Directory](public/js/directory.js) · [Geography](public/js/geography.js) |
| Bookmarks, visits and backups | [Preferences](public/js/preferences.js) · [Journal](public/js/journal.js) |
| Browser interactions and layout | [App](public/js/app.js) · [Styles](public/css) |
| Offline updates | [Service worker](public/sw.js) · [Manifest generator](app.py) |

[Run a search from Node](docs/publishing.md#run-a-query) · [Publish an update](docs/publishing.md) · [Release notes](docs/RELEASE_NOTES.md)

## Verify locally

Use Node.js 22.12 or later and Python 3.11 or later. After editing `public/`, run `node tools/garden.mjs --write` and review the changes to the coverage figures and offline manifest.

```sh
node tools/check-data.mjs
node --test
python3 -m unittest discover -s tests
node tools/garden.mjs --check
```

With the server running, [test the guide offline](docs/publishing.md#browser-smoke-tests). The [contributor guide](.github/CONTRIBUTING.md) covers the optional pre-commit hook.

## Review café data

Keep each café’s ID stable so existing bookmarks still work. Check the address, map pin and menu against the café’s own sources before updating `checkedOn`. [Compare a draft and review map attribution](docs/publishing.md#review-café-data).

## Collect candidates for editorial review

[The discovery tool](docs/publishing.md#collect-candidates-for-editorial-review) lists nearby candidates from OpenStreetMap. It leaves the directory unchanged.

## Contributing and reuse

Report vulnerabilities through the [security policy](.github/SECURITY.md). Licensing is under review. This repository grants no open-source license yet. Third-party terms still apply.
