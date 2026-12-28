# Instructions for coding agents

Good Grounds is a static guide to specialty coffee that works offline. The [README](README.md) explains how to run and check it, the [architecture chapter](public/docs/architecture.html) traces the data through the code, and the [contributor guide](.github/CONTRIBUTING.md) covers pull requests and what belongs in Git.

## Rules

These draw on *The Pragmatic Programmer* and *A Philosophy of Software Design*.

- Keep changes simple and reversible. Reuse existing code and data, start with the smallest working path through the app, and fix the underlying cause. Avoid speculative features, frameworks and layers.
- Give each fact one owner. Reuse domain code and data across the UI, handbook, tools and tests. Extract a shared rule when two callers would otherwise have to change together. Similar syntax alone is insufficient.
- Hide decisions behind small interfaces. A caller should describe its goal without knowing the storage format, projection math or ranking algorithm. Keep browser effects at the edges, and explain constraints and surprising behavior in comments.
- Reduce the cost of the next change. Keep unrelated concerns independent. Explain any migration and recovery path before changing a persisted format.
- Verify behavior. Reproduce a defect, add a regression check and test the public behavior. Exercise both served and portable paths when changing delivery.

## Before changing saved data or café entries

- Bookmarks and notes exist only in each person's browser. Changing a café `id` or a storage key loses them.
- Every save writes a complete list. Code that adds a stored setting must also add it to `decode`, `combine` and `saveAll` in `preferences.js`, and `app.js` must call `mergeSaved` before saving. Otherwise two open windows can erase each other's changes.
- A new release takes effect only after every open window of the guide is closed, so reloading is not enough.
- Never add a detail about a café to make a sentence read better. Vary the recommendation in café notes instead of beginning each one with "Ask".

## Where to start

| Change | Files |
| --- | --- |
| Café records and search | [`public/data`](public/data), [`directory.js`](public/js/directory.js), [`discovery.js`](public/js/discovery.js) |
| Map and coordinates | [`map.js`](public/js/map.js), [`geography.js`](public/js/geography.js) |
| Bookmarks and visits | [`preferences.js`](public/js/preferences.js), [`journal.js`](public/js/journal.js) |
| Interface | [`app.js`](public/js/app.js), [`public/css`](public/css) |
| Offline updates | [`sw.js`](public/sw.js), [`garden.mjs`](tools/garden.mjs) |

## Checks

Follow [Verify locally](README.md#verify-locally) for the relevant tests. After changing anything in `public/`, run `node tools/garden.mjs --write` and then `node tools/garden.mjs --check`, or the offline copy will be out of date.

Prepend a dated draft to [the release notes](docs/RELEASE_NOTES.md) with the changes, the tests you ran, the limitations and how to review it. Keep earlier entries intact.
