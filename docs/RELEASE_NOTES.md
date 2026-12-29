# Good Grounds release notes

## Iteration 34 (draft, 2026-12-29)

The data change example in the architecture chapter now ends with `node tools/garden.mjs --write`. The previous command, `python3 app.py --prepare-static`, refreshed the offline manifest and left the coverage counts out of date. The contributor guide now asks for Node.js 22.12 or later, like the README. The browser suite could fail at random because it clicked a bookmark before the saved list had opened, so it now waits for the list. The app and the café entries did not change.

The directory, manifest, Node and Python checks passed on Node.js 22, and the browser suite passed in Chromium. Physical phones were not tested. To review, follow the example in the architecture chapter with a draft directory and check that `node tools/garden.mjs --check` passes.

## Iteration 33 (draft, 2026-12-29)

The footer displays Ready offline only after the worker serving this window confirms that all release files are cached. It also explains when offline storage is unavailable or a downloaded update is waiting for open windows to close. The portable guide identifies itself as an offline file.

Try a search with filters, then press Escape or select Clear search. The city and filters stay in place. To review offline readiness, load the guide on localhost, wait for Ready offline and reload without a connection.

The directory, manifest, Node and Python checks passed. Chromium verified offline navigation, detection of a missing cached map and browsing without a service worker. Physical phones were not tested.

## Iteration 32 (draft, 2026-12-28)

The README diagram follows an offline café search from the cached directory to a matching card and pin. Review it in light and dark mode. Both versions passed local Chromium layout checks. The map is illustrative and does not show directions.

## Iteration 31 (draft, 2026-12-28)

New visitors search all cities immediately. The city picker keeps the query and filters when widening to All cities. To check, search for `Dart Coffee Co.` in a fresh profile. Choose Portland and reload to confirm it stays selected. Search again, then choose All cities to see the Santa Barbara result without retyping.

Directory, documentation, manifest, Node and Python checks passed. Tested the search flow offline in Chromium. Physical phones were not tested.

## Iteration 30 (draft, 2026-12-28)

The map now includes every match within a single map area, even when the list has more pages. Select San Francisco and check that all 13 pins appear before and after Show more. Directory, manifest, Node, Python and offline Chromium checks passed at desktop and phone widths. Physical phones were not tested.

## Iteration 29 (draft, 2026-12-28)

The README now shows how the offline cache feeds search and where personal data lives. Follow the links under How It Works to inspect each module. Local links and the manifest passed validation. The SVG was checked in Chromium in light and dark mode. GitHub rendering was not tested.

## Iteration 28 (draft, 2026-12-28)

Four cafés could disappear when searching for their full names because the guide interpreted “Co.” as Colorado. A phrase can now match a whole word in a café name as well as a state code. The README opens with a local setup and a runnable search example. The [user guide](USAGE.md) covers filters, backups and location privacy.

To review, select **All cities**, search for `Dart Coffee Co.`, then search for `CO` alone. The first should include the California business and the second should list only Colorado results.

All 194 directory entries passed validation, and the new search test found each café by its full name. All 35 Node tests, both Python tests, the documentation checks and the README search example passed. These checks do not verify business details or live map services.

## Iteration 27 (draft, 2026-12-28)

The scripts of the app now live in `public/js/` and its styles in `public/css/`, so that the top of `public/` holds only the page, the manifest and the offline files. The app behaves as before, and the storage keys, café IDs and backup format are unchanged. Instructions for one person’s own coding agents were removed. Because of this, earlier entries name some of those files without a link. The handbook now links to this repository under its current name.

The documentation and code now call the generated `precache.js` a precache manifest, which earlier entries call the offline inventory. The ranking chapter names the distance measure, the great-circle distance. Neither the file nor the ranking changed.

The directory check, 33 Node tests, 2 Python tests and both documentation commands passed. The Chromium checks passed at 1360, 390 and 320 pixels, including offline use, backups, two windows and an emulated iPhone. A browser that had the previous release installed moved to this one offline with its saved café intact, and the single-file export opened without errors. A physical iPhone was not tested.

To review the change, open the guide, wait for it to finish caching, close every window and open it again offline. Then export a single-file copy and open it.

## Iteration 26 (draft, 2026-12-28)

The [contributor guide](../.github/CONTRIBUTING.md#branches-and-pull-requests) now explains how to submit changes from a fork and when to remove a merged branch. Review the instructions for solo and team work. Documentation, offline inventory and file checks ran. The app did not change, so browser tests were skipped.

## Iteration 25 (draft, 2026-12-28)

The rules for editing visits and notes now live in [journal.js](../public/js/journal.js). The storage keys and backup format are unchanged. To review the change, record a visit, clear it and confirm the café remains bookmarked.

All 33 Node tests and both export tests passed. Chromium checks covered offline navigation, notes in two windows, backups and an emulated iPhone. A physical iPhone was not tested.

## Iteration 24 (draft, 2026-12-28)

The contributor guide and security policy now live in `.github/`. Release notes live in `docs/`. To review the move, open each link from the README and check the handbook instructions for a café edit. Local links and the offline inventory passed inspection. Browser behavior was not tested.

## Iteration 23 (draft, 2026-12-28)

The coding map links to source files, the handoff and the writing guide. To review it, follow the map from AGENTS.md and open the links for a café edit. Local links and the documentation check were verified. Browser tests were omitted because application files did not change.

## Iteration 22: Keeping personal files out of Git

**December 28, 2026 · Draft for review**

The [contributor guide](../.github/CONTRIBUTING.md#what-belongs-in-git) explains which files belong in the offline guide. The optional commit hook and the publishing workflow check the Git index. CI also scans the fetched history for credentials. A scan cannot verify distribution rights or identify every private note.

The path tests, workflow lint, directory check, 32 Node tests, 2 Python tests and both documentation commands passed. No browser or iPhone test was run. To review the exclusions, run `sh .github/test-files.sh`. It checks a fictional backup and a draft directory in a temporary Git index.

## Iteration 21: Reviewing contributions to the guide

**December 28, 2026 · Draft for review**

The [contributor guide](../.github/CONTRIBUTING.md) explains how to check a correction without changing saved café IDs. The [security policy](../.github/SECURITY.md) covers private reports. The pull request form asks for sources and dates. Git now ignores local `.env` files and common key and certificate files. The publishing workflow no longer saves checkout credentials.

The directory check, 32 Node tests, 2 Python tests and both documentation commands passed. Browser and iPhone tests were not run. No café entries changed.

Before publishing, review the source notices, confirm how to receive private reports and test the instructions from a clean checkout. The project license remains undecided.

## Iteration 20: Protecting saved cafés and notes

**December 27, 2026 · Draft for review**

Saved cafés and notes exist only in the browser, so this iteration looked for ways in which the app could lose them and corrected the ones that could be reproduced. Iterations 18 and 19 were made on separate branches and are combined here. Since both had used the number 18, the later one is now 19.

- With the guide open in two tabs, a bookmark or note saved in one was erased by the next save in the other. The same could happen between a browser and an installed app that share storage. Each window now takes in what the others have saved or removed before it saves anything itself. An open café shows the newer note, but text that you are typing stays as it is and the cursor does not move. Additionally, a change that the browser could not store is kept when another window saves.
- When a backup did not fit in the browser’s storage, only part of it could be stored and the warning disappeared with the sheet. Notes written afterward in the same window were not saved either. The app now says that the backup could not be stored and leaves everything as it was.
- Clearing **I have visited** by mistake and selecting it again replaced the date of an earlier visit with today’s date. The recorded date now returns, including one that you corrected a moment earlier. However, it returns only while the café is still open.
- A backup file with its notes missing is no longer reported as restored. In addition, a backup from a newer version of the app has its own message, and the number of cafés added counts only those that the guide can show.
- Text pasted into a note was cut at 1,000 characters without a message. The app now says when a note is full.
- Removing the bookmark of a community café also deletes its details, which leaves its visit and note stored but out of view. The app now asks first if the café has a visit or a note.
- The README and the Home Screen instructions now mention that Safari deletes a site’s saved data after seven days of Safari use without interaction with the site. According to WebKit, Home Screen apps are exempt.

The existing storage keys, storage formats and backup format are unchanged. No café entries were edited. The README, HANDOFF.md and this entry were also reworded in places to follow the owner’s writing guide, without changing any facts. The guide is now in `WRITING_STYLE.md`. `AGENTS.md` requires it for future work, and the writing style skill keeps only the rules for this project.

**Owner review**

- [ ] Open the guide in two tabs, save a different café in each, reload both and confirm that both cafés are present.
- [ ] Read the question that appears before a community café with a note is removed.
- [ ] Open a visited café, clear **I have visited**, select it again and confirm that the date is unchanged.
- [ ] Read the instructions under **Add to Home Screen** on an iPhone.

**Checks and limits**

Thirty-two JavaScript tests passed with Node.js 22 and 24. Two export tests, the directory validator and the documentation checks passed with Node.js 22. The Chromium checks passed at 1360, 390 and 320 pixels and with an iPhone profile, using a copy of the guide served from `/find-good-coffee-app/`, as GitHub Pages would serve it. The checks for two windows, backups and the new warnings also passed in the single-file export opened directly from disk. A simulated failure at each write of a restore, with and without a failure while undoing it, never removed an existing café or note.

The following checks were made before the last corrections to this iteration and were not repeated. First, the version on `main` was updated to this one in a browser that had it cached offline. The new version appeared after every window was closed, the saved note remained, and an update with a missing file left the working version in place. Backup files that were empty, cut short, unrelated or contained HTML did not damage saved data or run any script. Blocked storage, a refused location request and a failed OpenStreetMap search showed a message and left the guide usable. An axe-core audit in light and dark mode found no issues in the app or the handbook.

A window that still runs an earlier version does not notice other windows. If it saves something, it erases what this version saved after it was opened, and the note then also disappears here. Because of this, close old windows and old exported files first. If two windows change the same café at the same moment, the last change is kept.

Nothing was tested in Safari, Firefox or on a physical device, and the publishing workflow was not run. The statement about Safari comes from WebKit’s tracking prevention policy and was not reproduced.

## Iteration 19: Backup and restore

**December 27, 2026 · Draft for review**

Bookmarks and notes were stored in one browser with no way to move or recover them. They can now be saved to a file, which is useful before changing hosts or when moving from Safari to the Home Screen app.

- **Saved → Back up or restore** creates a file with your saved cafés, visits, notes and tastes. On iPhone and iPad it opens the share sheet, where the file can be saved to Files. Other devices download it.
- Restoring adds missing cafés and notes. If a café has a note in both places, the one on the device is kept. The file is not encrypted.
- The installed app asks the browser not to clear its data when storage runs low. The browser may decline.
- After you select Near me, the button reads **Update** instead of repeating the title.
- Café names now use the correct heading level for screen readers. An accessibility audit found this one issue.

The existing storage keys and formats are unchanged.

**Owner review**

- [ ] On an iPhone, save a café with a note, create a backup and save it to Files.
- [ ] Restore that file in the Home Screen app and confirm that the note appears.

**Checks and limits**

Twenty-seven JavaScript tests, two export tests, the directory validator and the documentation checks passed. Chromium checks passed at 1360, 390 and 320 pixels and with an iPhone profile. They include moving a backup to a new profile and rejecting an unrelated file. The accessibility audit used axe-core and found no remaining issues in the app or handbook, in light or dark mode. WebKitGTK 2.52.6, which shares Safari’s engine, passed the main flow, offline use and restoring a backup.

The iPhone share sheet was simulated. Saving to Files, choosing a file in the Home Screen app and the request to keep data still need a real device.

## Iteration 18: Shared notes for AI agents

**December 26, 2026 · Draft for review**

Different AI tools can now continue each other's work in this repository. The app is unchanged.

- `HANDOFF.md` records the current state, the work in progress, what comes next and what an agent should know before making changes.
- `AGENTS.md` now explains how to check for overlapping work before starting and what to write down before finishing. The owner's other active projects use the same steps.
- A small setting makes Gemini CLI read `AGENTS.md`, which it does not do by default.

**Owner review**

- [ ] Read HANDOFF.md and correct the order of the next steps if needed.
- [ ] Start a task with another AI tool and confirm that it reads both files without being told.

**Checks and limits**

The documentation checks, JavaScript tests and export tests passed. No other AI tool was run against these files. The browser checks were not repeated, because nothing in the app changed.

## Iteration 17: The redesign and the national directory together

**December 26, 2026 · Draft for review**

The `develop` and `main` branches had separate work that is now combined. The app has the redesign, visit journal and phone layout from `main`, together with the 194 cafés in 82 cities, offline handbook and documentation checks from `develop`.

- Saved cafés, notes, tastes and the last city are now read and written in `public/preferences.js`. Existing storage keys and formats are unchanged. A damaged item is still copied before it can be replaced.
- The handbook was rewritten in the project’s writing style and updated for the redesign. It previously described numbered pins, green tags and fonts that are no longer used. It now shares the app’s typeface, colors and dark setting, and opens from **About → Read the handbook**.
- Map pins and screen reader labels include the street address, which distinguishes branches that share a name.
- Among the 86 cafés added on `develop`, recommendations that begin with “Ask” fell from 54 to 9. Addresses, pins, tags, sources and review dates are unchanged.
- Both branches had used iteration numbers 8 to 11. The December 14 entries keep those numbers, and the December 26 entries are now 12 to 16.

**Owner review**

- [ ] Choose Boston or Washington, DC, and check the list, map pins and a café’s page.
- [ ] Open the handbook from About on a phone and return to the app.
- [ ] If you already use the app in a browser, confirm that your saved cafés, notes and tastes are still present.

**Checks and limits**

Twenty-four JavaScript tests, two export tests, the directory validator and the documentation checks passed. Chromium checks passed offline at 1360, 390 and 320 pixels and with an iPhone profile, including the handbook. At 320 pixels, all 194 café pages and all 82 city maps opened. Bookmarks, a note, tastes and a city saved in the previous format loaded correctly, and the single-file export opened.

Safari, a physical iPhone and the publishing workflow remain unchecked for this version. The café notes were edited from their existing text, and no menus, hours or websites were rechecked.

## Iteration 16: Consistent writing style

**December 26, 2026 · Draft for review**

I revised the writing throughout the repository to be more formal and consistent. This covers the README, release notes, café notes, app text and code comments.

- A writing style skill records the rules, and `AGENTS.md` now requires it for future work.
- The README explains finding a café in short sections instead of one long list.
- Of the 108 café recommendations, 69 previously began with “Ask”. That number is now 25. Several descriptions were also reworded, without adding new claims about any café.
- In the app, “Been there” is now “Visited”, and messages use complete sentences.
- Three names that contained a dash now use a comma, such as Scout Coffee, Morro Bay. Café IDs and all other details are unchanged, so existing bookmarks and notes still apply.
- Earlier release notes were edited for wording only. Their dates, facts, checklists, links and draft status were kept.

**Owner review**

- [ ] Read the writing style skill and correct anything that does not match how you write.
- [ ] Read About in the app and the recommendations for several cafés you know.

**Checks and limits**

Nineteen JavaScript tests, two export tests and the directory validator passed. Chromium checks passed at 1360, 390 and 320 pixels and with an iPhone profile. A comparison of the café data confirmed that only names, descriptions and recommendations changed.

The café notes were edited from their existing text, and I did not recheck any café’s menu, hours or website. The style is based on the owner’s request and public project documentation, so it needs the owner’s judgment. The `develop` branch contains later work, including a handbook and more cafés, that is not in `main`. Its text was not revised.

## Iteration 15: Debugging before first use

**December 26, 2026 · Draft for review**

This update fixes five problems found while testing the app before its first use.

- One damaged saved item could hide the others and allow the next save to overwrite them. Each item is now read separately, and the app keeps a copy of anything it cannot read.
- Near me gave no feedback while it waited for a location. It now shows “Locating…”.
- On a phone, choosing a city opened the keyboard over the list. The keyboard now stays closed until the field is selected.
- Return in the search field now closes the keyboard.
- Messages were hidden behind an open sheet and now appear above it.

**Owner review**

- [ ] Publish the guide, add it to an iPhone Home Screen and try Near me with location allowed and denied.
- [ ] Add a note, close the app fully and reopen it in airplane mode.

**Checks and limits**

I ran the app in WebKitGTK 2.52.6, which shares Safari’s engine. The list, map, notes, filters and city picker worked, as did a reload with the server stopped. A separate check at 320 pixels opened all 108 cafés and every city map. The JavaScript, export, directory and Chromium checks passed, with new tests for the fixes above. The single-file export opened with its font.

These results do not confirm behavior on iOS. Home Screen installation, the iPhone keyboard, the location prompt, the share sheet and the publishing workflow still need a real device or a first run. Café hours and websites were not rechecked.

## Iteration 14: A simpler café list and new typeface

**December 26, 2026 · Draft for review**

I reviewed the interface against [a designer’s guide to AI defaults](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c), [a list of common signs of AI design](https://raw.githubusercontent.com/referodesign/refero_skill/f78b4eccf112d7a179b92afeafdd7e8684560ac2/references/anti-ai-slop.md) and Apple’s guidance on [lists](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) and [layout](https://developer.apple.com/design/human-interface-guidelines/layout). The following changes resulted from that review.

- Each café in the list now opens with the first line of its note, which replaces a row of tags. The tags moved to the café’s page.
- Cafés appear in a plain ruled list, and the map runs edge to edge on a phone.
- Titles use [Barlow](https://github.com/jpt/barlow), a typeface that draws on California’s highway signs and license plates. It was chosen because 95 of the 108 cafés are in California. The font is one 21 KB file, stored with the app under the SIL Open Font License. All other text uses the system font.
- Rust is reserved for the main action, saved cafés, map pins and active controls. Other icons and links are plain.
- Directions is the only filled button on a café’s page.
- The search field suggests a real search, and the filter button states how many cafés it will show. The About page and empty screens were rewritten.

Café records, bookmarks, notes and tastes are unchanged.

**Owner review**

- [ ] Read through a city’s list and decide whether the opening lines help you choose.
- [ ] Decide whether you like Barlow for titles.
- [ ] Press and hold a café on an iPhone. The row should highlight.
- [ ] Read About and edit anything that does not match your voice.

**Checks and limits**

Nineteen JavaScript tests, two export tests and the directory validator passed. Chromium checks passed at 1360, 390 and 320 pixels and with an iPhone profile. Light and dark screenshots were reviewed. Two of the articles found during research were blocked and were not used. Safari, a physical iPhone and the publishing workflow remain unchecked.

## Iteration 13: Simplified design

**December 26, 2026 · Draft for review**

This redesign takes its direction from Dila and Vibe. It uses one large title, the system font, plain cards, a single accent color and sheets that slide up on a phone. It also follows the device’s light or dark setting.

| Before | Now |
| --- | --- |
| City in a button, a heading and a map caption | The city is the title. Tap it to change it. |
| Cards with a number, description and tag pills | Name, neighborhood and one line on what it is known for |
| Quick filters, filter chips and a filter menu | One filter button with a count |
| Previous and Next | Show more |
| Installation banner | A link at the bottom of the list |
| Three custom font files and a hero image | The device’s own font and no image |

Near me now sorts by distance. My taste moved under the **For you** sort. Saved no longer has its own city picker, but its search accepts city names. Map pins no longer have numbers, and selecting one opens the café. Bookmarks, notes, tastes and all 108 café records are unchanged. This replaces the layout and installation tip described in iteration 12.

**Owner review**

- [ ] On a phone, change the city, open a café, add a note and find it again in Saved.
- [ ] Switch the phone between light and dark, and open a map in each.
- [ ] Sort by **For you** and select **Edit my taste**. Check that it is easy to find.
- [ ] Decide whether you miss anything that was removed.

**Checks and limits**

Nineteen JavaScript tests, two export tests and the directory validator passed. Chromium checks passed at 1360, 390 and 320 pixels and with an iPhone profile, including a new check that content never exceeds the screen width. Light and dark screenshots were reviewed. Safari, a physical iPhone and the publishing workflow remain unchecked.

## Iteration 12: Phone layout and a visit journal

**December 26, 2026 · Draft for review**

- On a phone, Explore and Saved moved to a tab bar at the bottom, clear of the home indicator. The page also respects the notch in landscape.
- iPhones show a dismissible tip with Add to Home Screen steps, and Android browsers that support installation show their own prompt. The tip stays hidden in the installed app.
- Each café has a visit journal where you can mark it as visited, set the date and write a note. Entries save as you type. Saved can show All, Want to try or Been there.
- When no café is within two miles, Near me offers a list of the nearest guide cafés.
- A café can be shared from its details. Directions open Apple Maps on iPhone and iPad.
- A GitHub Pages workflow, started by hand, can publish the guide over HTTPS, which installation requires. Nothing has been published.

The café directory, maps and existing bookmarks are unchanged.

**Owner review**

- [ ] Choose a host. For GitHub Pages, follow [Use on a phone](../README.md#use-on-a-phone). The published site is public.
- [ ] On an iPhone, open the HTTPS address in Safari, follow the tip and launch the app from the Home Screen. Check the tab bar and the top of the page.
- [ ] In the installed app, mark a café visited, add a note, close the app fully and reopen it.
- [ ] After one complete online load, switch on airplane mode and open a city map.
- [ ] Try Near me, Share and Directions.

**Checks and limits**

Nineteen JavaScript tests, two export tests and the directory validator passed. Chromium checks passed at 1360, 390 and 320 pixels, covering offline use, search, maps, bookmarks, notes and the nearest-café fallback. An iPhone profile in Chromium covered the tip and Apple Maps links. The same checks passed from a subfolder, as GitHub Pages would serve it.

Not yet checked: Safari, a physical iPhone, Android’s install prompt, the native share sheet and the publishing workflow. Visits and notes have no backup or sync. On iOS, data in Safari may not carry over to the Home Screen app. This is not an App Store release.

## Iteration 11: First listings in 17 more US cities

**December 14, 2026 · Draft for review**

This iteration adds 49 café locations and 17 offline street maps. The guide now covers 194 cafés in 82 cities across 16 states and Washington, DC. All 145 previous listings are unchanged. Street addresses distinguish branches in the handbook picker, map tooltips and accessible button labels. The handbook now compares two Boston listings to show what evidence supports a brewing method or a roaster’s range.

### Review by city

Each link opens a business source. For roasters that publish one location list, the address identifies the branch.

| City | Added | Locations |
| --- | ---: | --- |
| Atlanta, GA | 2 | [BRASH Coffee, 1168 Howell Mill Rd, Suite 0516](https://brashcoffee.com/pages/locations), [BRASH Coffee, 667 Auburn Ave NE, Suite 130](https://brashcoffee.com/pages/the-beltline) |
| Austin, TX | 5 | [Intelligentsia Coffee, 607 W 3rd St, Suite 0110](https://www.intelligentsia.com/pages/austin-coffeebar), [Merit Coffee, 222 West Ave, Suite 120](https://meritcoffee.com/pages/seaholm), [Merit Coffee, 1105 S Lamar Blvd](https://meritcoffee.com/pages/south-lamar), [Merit Coffee, 4615 N Lamar Blvd, Suite 303A](https://meritcoffee.com/pages/triangle), [La Colombe, 525 N Lamar Blvd](https://www.lacolombe.com/pages/cafes) |
| Boston, MA | 2 | [George Howell Coffee, 505 Washington St](https://georgehowellcoffee.com/pages/the-godfrey-hotel), [Intelligentsia Coffee, 225 Franklin St](https://www.intelligentsia.com/pages/post-office-square-coffeebar) |
| Chicago, IL | 6 | [Intelligentsia Coffee, 3123 N Broadway](https://www.intelligentsia.com/pages/broadway-coffeebar), [Intelligentsia Coffee, 53 W Jackson Blvd](https://www.intelligentsia.com/pages/monadnock-coffeebar), [Intelligentsia Coffee, 53 E Randolph St](https://www.intelligentsia.com/pages/millennium-park-coffeebar), [La Colombe, 955 W Randolph St](https://www.lacolombe.com/pages/cafes), [La Colombe, 1552 N Damen Ave](https://www.lacolombe.com/pages/cafes), [La Colombe, 858 W Armitage Ave](https://www.lacolombe.com/pages/cafes) |
| Dallas, TX | 2 | [Merit Coffee, 2639 Main St](https://meritcoffee.com/pages/deep-ellum), [Merit Coffee, 4124 Abrams Rd](https://meritcoffee.com/pages/lakewood) |
| Denver, CO | 3 | [Corvus Coffee Roasters, 1740 S Broadway](https://www.corvuscoffee.com/pages/locations), [Corvus Coffee Roasters, 1557 N Logan St](https://www.corvuscoffee.com/pages/locations), [Corvus Coffee Roasters, 1580 E 39th Ave](https://www.corvuscoffee.com/pages/locations) |
| Detroit, MI | 1 | [Madcap Coffee Company, 1413 Farmer St](https://www.madcapcoffee.com/pages/parkers-alley-detroit) |
| Houston, TX | 1 | [Boomtown Coffee, 242 W 19th St](https://boomtowncoffee.com/pages/heights) |
| Miami, FL | 1 | [Panther Coffee, 2390 NW 2nd Ave](https://panthercoffee.com/pages/retail-store-locations) |
| Minneapolis, MN | 4 | [Spyhouse Coffee Roasters, 2451 Nicollet Ave S](https://spyhousecoffee.com/pages/cafes), [Spyhouse Coffee Roasters, 945 Broadway St NE](https://spyhousecoffee.com/pages/cafes), [Spyhouse Coffee Roasters, 2404 Hennepin Ave S](https://spyhousecoffee.com/pages/cafes), [Spyhouse Coffee Roasters, 907 Washington Ave N](https://spyhousecoffee.com/pages/cafes) |
| Nashville, TN | 3 | [Crema Coffee Roasters, 15 Hermitage Ave](https://crema-coffee.com/pages/crema-downtown), [Crema Coffee Roasters, 226 Duke St](https://crema-coffee.com/pages/crema-east-nashville), [Elixr Coffee Roasters, 5045 Broadway Place](https://elixrcoffee.com/pages/about-us-and-locations) |
| Philadelphia, PA | 7 | [Elixr Coffee Roasters, 207 S Sydenham St](https://elixrcoffee.com/pages/about-us-and-locations), [Elixr Coffee Roasters, 1600 Market St](https://elixrcoffee.com/pages/about-us-and-locations), [Elixr Coffee Roasters, 315 N 12th St](https://elixrcoffee.com/pages/about-us-and-locations), [La Colombe, 1335 Frankford Ave](https://www.lacolombe.com/pages/cafes), [La Colombe, 130 S 19th St](https://www.lacolombe.com/pages/cafes), [La Colombe, 1414 S Penn Square](https://www.lacolombe.com/pages/cafes), [La Colombe, 100 S Independence Mall W](https://www.lacolombe.com/pages/cafes) |
| Phoenix, AZ | 2 | [Caffe Vita, 509 W McDowell Rd](https://www.caffevita.com/pages/locations), [Cartel Roasting Co., 2201 N 7th St](https://www.cartelroasting.co/pages/locations) |
| San Antonio, TX | 1 | [Merit Coffee, 7338 Louis Pasteur Dr, Suite 204](https://meritcoffee.com/pages/medical-center) |
| Seattle, WA | 3 | [Caffe Vita, 1005 E Pike St](https://www.caffevita.com/pages/locations), [Espresso Vivace, 532 Broadway Ave E](https://espressovivace.com/retail/brix/), [Espresso Vivace, 227 Yale Ave N](https://espressovivace.com/retail/alley-24/) |
| St. Louis, MO | 1 | [Blueprint Coffee, 6225 Delmar Blvd](https://blueprintcoffee.com/locations/) |
| Washington, DC | 5 | [La Colombe, 900 6th St NW](https://www.lacolombe.com/pages/cafes), [La Colombe, 1710 I St NW](https://www.lacolombe.com/pages/cafes), [La Colombe, 924 Rear N St NW](https://www.lacolombe.com/pages/cafes), [La Colombe, 201 M St NE](https://www.lacolombe.com/pages/cafes), [Lost Sock Roasters, 1100 4th St NE](https://lostsockroasters.com/pages/cafe) |

### Checks and owner review

- I matched named OpenStreetMap points to business listings and reviewed 42 distinct source pages. This is an initial selection. Some cities have one café and several others feature multiple branches of one roaster. No on-site checks were performed. Menus, hours and bean availability can change.
- The directory validator, 22 Node tests and two Python tests passed. A new test checks every guide city’s map dimensions and label metadata. Offline Chromium checks passed at 320, 390 and 1360 pixels. At 390 pixels, all 49 new cards and pins loaded across 17 cities in both the served app and the portable export. The export used an offline browser test route.
- Try **Boston** with the **Pour-over** filter, then clear it to see both locations. Compare the sources in each detail view. In **Washington, DC**, try the Blagden Alley address and check the entrance before visiting.

## Iteration 10: Design rules and automatic documentation checks

**December 14, 2026 · Draft for review**

- The project’s engineering rules are now recorded in [AGENTS.md](../AGENTS.md). The [architecture chapter](../public/docs/architecture.html) shows how they apply to maps, recommendations and browser settings.
- Map coverage and projection are now separate from drawing. Browser preferences are read separately, so corrupt community data no longer hides unrelated taste settings. Existing keys and bookmark IDs stay the same. Portable exports now pick up new app modules automatically.
- A Codex docs gardener was added for editorial review. A local pre-commit hook refreshes coverage and the offline inventory from staged files and asks for review when they change. Enable it per checkout as described in the [README](../README.md#design-and-documentation). GitHub Actions checks pushes and pull requests without editing the branch.

**Checks.** All 21 Node tests and two Python export tests passed. Chromium passed offline checks at 320, 390 and 1360 pixels. The exported HTML retained a bookmark after reload using an offline browser test route. Browser policy blocked direct file navigation. A temporary repository test confirmed the gardener detected stale counts and broken links, regenerated output and preserved unstaged edits.

**Owner review.** Open Saved and My taste in an existing browser profile. Confirm your preferences survived and compare a city map with the previous release. Run `node tools/garden.mjs --check` and read the engineering examples. Review prose and business sources separately. Automation checks local files and cannot verify live café offerings.

## Iteration 9: Offline handbook bookmarks

**December 14, 2026 · Draft for review**

Opening any handbook chapter now sets up offline access to the whole guide. Directory links such as `docs/` and chapter bookmarks with query parameters reopen offline. The README and architecture chapter explain the first load. The ranking exercise now gives an example you can try with its single preference selector.

All 18 Node tests and two Python tests passed. Chromium verified a fresh handbook visit followed by offline navigation into the app. The ranking exercise and app checks passed at 320, 390 and 1360 pixels. Local documentation links and all 145 directory records passed offline checks. External business pages were not rechecked.

**Owner review.** On your phone, open `docs/?from=bookmark` over HTTPS in a fresh browser profile. Allow the download to finish, switch to airplane mode and reload. Choose **Discovery → Roast profile** and check that Heart Coffee Roasters comes first. Select **Open app** and try a city map. Physical device behavior still needs review.

## Iteration 8: California expansion and interactive handbook

**December 14, 2026 · Draft for review**

This iteration adds 37 California cafés, 18 new cities and 18 offline street maps. The guide now covers 145 cafés in 65 cities, including 132 in California. All 108 earlier listings retain their IDs.

Open **Guide notes → How we find cafés and build the guide** in the served app. Four HTML chapters explain sourcing, recommendations, interface design and offline operation. Inspect any listing’s evidence or try the recommendation algorithm without changing your settings.

### Review the additions

Each link opens a primary source for that location. Check the branch address and compare the highlighted drinks with the current menu. For a map check, try Davis, then switch to San Francisco and open the second page of results.

| City | New cafés |
| --- | --- |
| Auburn | [Depoe Bay Coffee Roasters](https://depoebaycoffee.com/) |
| Burlingame | [Equator Coffees](https://www.equatorcoffees.com/pages/burlingame) |
| Carlsbad | [Baba Coffee](https://babacoffee.com/) |
| Culver City | [The Boy & The Bear](https://theboyandthebear.com/pages/the-grey-store) |
| Davis | [Mishkas Cafe](https://www.mishkascafe.com/), [Pachamama Coffee](https://pachamamacoffee.com/pages/pachamamacoffeelocations), [Temple Coffee Roasters](https://templecoffee.com/pages/davis) |
| Encinitas | [Pannikin Coffee & Tea](https://pannikincoffeeandtea.com/pages/locations), [Philz Coffee](https://philzcoffee.com/locations/encinitas) |
| Escondido | [Manzanita Roasting Company](https://www.thegrandescondido.org/) |
| Folsom | [Temple Coffee Roasters](https://templecoffee.com/pages/folsom) |
| La Mesa | [Lightbulb Coffee](https://www.lightbulbcoffee.com/), [Dark Horse Coffee Roasters](https://www.darkhorsecoffeeroasters.com/locations-3) |
| Manhattan Beach | [Verve Coffee Roasters](https://www.vervecoffee.com/pages/locations), [Two Guns Espresso](https://twogunsespresso.com/) |
| Menlo Park | [Andytown Coffee Roasters](https://andytownsf.com/pages/locations), [Saint Frank Coffee](https://www.saintfrankcoffee.com/pages/our-locations) |
| Oceanside | [Better Buzz Coffee](https://betterbuzzcoffee.com/pages/oceanside-mission-ave-location) |
| Oxnard | [Ragamuffin Coffee Roasters](https://ragamuffinroasters.com/pages/coffee-locations) |
| Redondo Beach | [Offset Coffee](https://www.offsetcoffee.com/pages/locations) |
| Redwood City | [Coffeebar](https://coffeebar.com/locations/) |
| Roseville | [Bloom Coffee & Kitchen](https://www.bloomcoffee.com/), [The Fig Tree Coffee, Art, & Music Lounge](https://figtreecoffee.com/), [World Traveler Coffee Roasters](https://worldtravelercoffee.com/) |
| San Francisco | [Abanico Coffee Roasters](https://www.abanicocoffee.com/), [Grand Coffee](https://www.grandcoffeesf.com/), [Flywheel Coffee Roasters](https://flywheelcoffee.com/), [The Mill](https://www.themillsf.com/location), [Sextant Coffee Roasters](https://sextantcoffee.com/pages/location), [Red Bay Coffee](https://www.redbaycoffee.com/pages/cafes) |
| Santa Monica | [Café Demitasse](https://cafedemitasse.com/pages/coffee-bars), [goodboybob Coffee Roasters](https://goodboybob.com/), [10 Speed Coffee](https://www.10speedcoffee.com/santamonica), [Dogtown Coffee](https://www.dogtowncoffee.com/) |
| Solana Beach | [Seven Seas Roasting Co.](https://sevenseasroasting.com/pages/locations) |
| Ventura | [Beacon Coffee Company](https://beaconcoffee.com/pages/visit-us) |
| Woodland | [Gallery Coffee Roasters](https://www.gallerycoffeeroasters.com/) |

### Checks and limits

- I checked 90 distinct business and source URLs across the additions and compared pins with named map points. These were online checks. Hours, seasonal drinks and daily bean selections can change.
- Directory validation, 18 Node tests and two Python tests passed. Browser checks covered the four chapters offline at 320, 390 and 1360 pixels. The single-file app loaded all 65 cities offline at 390 pixels.
- Before approval, try the handbook on your phone and confirm the linked sources support the tags you expect. External links require a connection.

## Iteration 7: Search across cities and tasting notes

**December 13, 2026 · Draft for review**

Choose **All cities** to search 108 cafés across 47 cities. Combine a place with a drink, flavor or brewing method in any order. **Search all cities** expands an empty local search while keeping the query and filters. Explore remembers your manual city or region selection. Nearby coordinates stay in memory.

The header is more compact, which leaves more room for results. Filters can be removed directly above the list, individually or together, and pagination now sits below the results. Keyboard focus follows the results heading after a page change and stays with a bookmarked café when recommendations reorder. A delayed location response can no longer overwrite a newer manual city choice.

**20 additional California locations**

All 88 previous records and IDs are unchanged. The Bay Area gained ten locations and Southern California gained ten. Six new offline maps cover Costa Mesa, Fullerton, Long Beach, Martinez, Napa and Pasadena. Menlo Park shares coverage with Palo Alto.

| City | New cafés and location sources |
| --- | --- |
| Berkeley | [1951 Coffee Company](https://1951coffee.com/pages/cafe), [MY Coffee Roastery](https://www.mycoffeeroastery.com/location) |
| Costa Mesa | [Portola Coffee Roasters](https://www.portolacoffee.com/) |
| Fullerton | [Klatch Coffee](https://cafes.klatchcoffee.com/order/klatch-coffee-fullerton) |
| Healdsburg | [Flying Goat Coffee](https://flyinggoatcoffee.com/cafes/) |
| Long Beach | [Rose Park Roasters](https://roseparkroasters.com/pages/contact), [Recreational Coffee](https://www.recreationalcoffee.com/), [Sheldrake Coffee Roasting](https://www.sheldrakecoffeeroasting.com/pages/contact) |
| Martinez | [States Coffee](https://www.statescoffee.com/) |
| Menlo Park | [Coffeebar](https://coffeebar.com/locations/) |
| Napa | [Napa Valley Coffee Roasting Company](https://napavalleycoffee.com/), [Naysayer Coffee Roasters](https://naysayercoffee.com/locations) |
| Oakland | [Ain’t Normal Café](https://www.aintnormalcafe.com/pages/about-1), [Bicycle Coffee](https://www.bicyclecoffeeco.com/pages/bicycle-coffee-locations-oakland-tokyo-cafes-and-roasteries), [Mother Tongue Coffee](https://mothertonguecoffee.com/pages/cafe-bar) |
| Pasadena | [Jones Coffee Roasters](https://www.jonescoffeeroasters.com/pages/locations), [The Boy & The Bear](https://theboyandthebear.com/pages/the-green-store), [Jameson Brown Coffee Roasters](https://www.jamesonbrown.com/), [Café de Leche](https://www.cafedeleche.net/pasadena-city-college), [Rosebud Coffee](https://www.rosebudcoffee.com/pasadena) |

**Owner review**

- [ ] Choose Sacramento, search for `pandan San Jose`, then select **Search all cities**. Academic Coffee should appear with the query intact.
- [ ] Search for `Oakland decaf`. Check Bicycle Coffee’s source and recommendation. Apply and remove several filters without losing the query.
- [ ] Type Pasadena in the city picker, press Enter and reload. Verify five listings and their pins. Confirm access and hours for Café de Leche’s campus location.
- [ ] In Saved, select another city and return to Explore. Check that the previous Explore location remains selected.

**Checks and limits**

The directory passed validation with 196 distinct source links. All 50 distinct website and source URLs for the additions loaded during review. The 20 locations matched named OpenFreeMap points. Portola’s pin uses the alternate name Portola Coffee Lab. Some beans are seasonal or retail offerings. Check the café’s current menu and hours before visiting.

Search, filtering and sorting now share a testable function. Checks covered 18 JavaScript tests, two Python export tests, and desktop and mobile Chromium checks for offline search, maps, saved locations, keyboard controls and delayed geolocation. Portable HTML testing loaded the exported contents offline. Opening local attachments still depends on the device and viewer. Live community search depends on the public Overpass service.

## Iteration 6: California expansion

**December 13, 2026 · Draft for review**

The guide now has 88 locations, of which 75 are in 38 California cities. This draft adds 50 locations in 28 more cities and preserves the 38 existing records and IDs. Counts refer to physical locations, since several roasters have more than one café.

Choose **California** for a statewide list or type a city into the location picker for its offline street map. The Bay Area list still covers its original nine cities. All 28 new maps are included in the portable guide, increasing its download size.

| Region | Added | Places to explore |
| --- | ---: | --- |
| Northern California and the Sierra | 8 | Arcata, Chico, Grass Valley, Mount Shasta, Redding, Truckee |
| San Joaquin Valley | 7 | Bakersfield, Clovis, Fresno, Lodi, Modesto |
| Central Coast | 8 | Monterey, Morro Bay, Paso Robles, San Luis Obispo, Santa Barbara, Santa Cruz |
| Los Angeles | 9 | Echo Park, Highland Park, Silver Lake and other neighborhoods |
| Orange County and Inland Empire | 10 | Joshua Tree, Laguna Beach, Newport Beach, Orange, Palm Springs, Redlands, Riverside, San Juan Capistrano |
| San Diego County | 8 | Carlsbad and San Diego |

**Owner review**

- [ ] Pick **California** and search for **Fresno**. Check the three locations, then select Fresno in the city picker to see the pins.
- [ ] Filter by **Multi-roaster** and check Dayglow in Silver Lake. In Palm Springs, try **Specialty signals only**. Ernest Coffee has espresso and food evidence only. The other 49 additions have at least one documented specialty practice.
- [ ] Review the two Theory locations. The Redding map point uses the former Theory Collaborative name. Confirm Stereoscope’s Sunset Boulevard hours before visiting. Its site displayed a closed indicator alongside a regular schedule.
- [ ] Open San Diego’s map and check the span from Gaslamp to Sabre Springs. The map was expanded after a northern pin was clipped on smaller screens.

**Checks and limits**

All 88 records passed the directory validator. The 50 additions cite 93 distinct source pages. All 121 distinct website and citation URLs loaded during review. Names and street addresses were checked against business sources and pins matched to [OpenStreetMap data via OpenFreeMap](../README.md#review-café-data). Seasonal offerings, event schedules and current opening status can change. This is a selection of cafés, with gaps in rural communities and suburbs.

Fourteen JavaScript tests and two export tests passed. Browser checks covered offline maps, statewide paging, city search, saves and the portable HTML contents at three screen widths. The cloud browser restricts direct navigation to local files. Device-specific download behavior remains unverified.

## Iteration 5: Open the guide offline

**December 13, 2026 · Draft for review**

The [portable export](../README.md#open-a-single-file) packages the full guide as one HTML file. It uses the same café records, maps and app code as the served version. Basic viewers that disable JavaScript can show the directory by city. All 38 records and bookmark IDs are unchanged.

The separate review PDF includes the Sacramento and Bay Area screenshots, the 20 cafés from iteration 4, 39 source links and 20 map pins. The workbook remains available for recording decisions. Chromatic’s suite and Voyager’s by-the-cup menu still need confirmation.

**Owner review**

- [ ] Save **Good-Grounds-Offline.html** and open it in a current browser. Choose Sacramento and confirm the eight cafés appear offline.
- [ ] Choose Bay Area, search for Oakland and open a recommendation. Try saving a café, then reopen the same file in the same browser to check whether your device keeps bookmarks.
- [ ] Open **Cafe-Review.pdf** and compare the Sacramento and Bay Area additions with their linked sources.

**Checks and limits**

All 13 JavaScript tests and both export tests passed. Offline browser tests of the HTML contents covered all 12 cities at three screen widths, including maps, search, regional pages and saves. With scripts disabled, all 38 cafés appeared in the reading copy. The served guide also passed its offline browser checks. The six-page PDF was checked for all 20 names, addresses and 59 links.

Cloud browser policy blocked direct navigation to local files. I loaded the exported contents into an offline browser for testing. Opening a downloaded attachment on your device remains unverified. Some viewers block interactive HTML, and local bookmark storage varies by browser. Websites, map links and online search need a connection. Rebuild the portable copy after guide updates.

## Iteration 4: Sacramento and the Bay Area

**December 12, 2026 · Draft for review**

The guide grew from 18 to 38 cafés, with eight additions in Sacramento and 12 in the Bay Area. All 18 previous entries and their bookmark IDs are unchanged. The additions are new to the guide, and opening dates were not a selection criterion.

**New cafés and location sources**

| City | Additions |
| --- | --- |
| Sacramento | [Temple Coffee Roasters](https://templecoffee.com/pages/k-street), [Pachamama Coffee](https://pachamamacoffee.com/pages/pachamamacoffeelocations), [Chocolate Fish Coffee Roasters](https://chocolatefishcoffee.com/locations/), [Camellia Coffee Roasters](https://camelliacoffeeroasters.com/contact/), [Scorpio Coffee](https://www.scorpio.coffee/), [Coffee Works](https://coffeeworks.com/in-the-works/jump-start-cafe/), [Milka Coffee Roasters](https://www.milkacoffee.com/location), [World Traveler Coffee Roasters](https://worldtravelercoffee.com/) |
| San Francisco | [The Coffee Movement](https://www.thecoffeemovement.com/), [Linea Caffe](https://lineacaffe.com/visit-us/) |
| Oakland | [Highwire Coffee Roasters](https://www.highwirecoffee.com/pages/locations/rockridge), [Timeless Coffee](https://timelesscoffee.com/) |
| Berkeley | [CoRo Coffee Room](https://www.corocoffee.com/) |
| Mill Valley | [Equator Coffees](https://www.equatorcoffees.com/pages/downtown-mill-valley) |
| Healdsburg | [Black Oak Coffee Roasters](https://blackoakcoffee.com/pages/locations) |
| Palo Alto | [Verve Coffee Roasters](https://www.vervecoffee.com/pages/locations) |
| Santa Clara | [Voyager Craft Coffee](https://voyagercraftcoffee.com/) |
| San Jose | [Chromatic Coffee](https://www.chromaticcoffee.com/pages/visit), [Academic Coffee](https://www.sanjose.org/listings/academic-coffee) |
| Campbell | [Barefoot Coffee Roasters](https://www.barefootcoffee.com/pages/campbell) |

**How to explore**

- **Bay Area, CA** shows 17 cafés across nine cities, including the five previous San Francisco entries. Search by city in this list, or choose an individual city for a street map. Six new maps work offline after the initial download.
- **Multi-roaster** finds cafés that explicitly describe serving coffees from several roasters. This preference also works in **My taste**.
- Each addition includes a recommendation, coffee practices and dated sources. Some tags describe the roaster’s range. Beans, drinks and classes can change.

**Owner review**

- [ ] In **Sacramento**, check the eight pins. Filter by **Roasts on-site** for Camellia and Chocolate Fish. Review [Camellia’s menu](https://camelliacoffeeroasters.com/menu/) alongside its recommendation.
- [ ] In **Bay Area**, search for Oakland, then clear the search and choose **Multi-roaster**. Check [CoRo’s rotating menu](https://www.corocoffeeroom.com/) and [The Coffee Movement’s guest roasters](https://www.thecoffeemovement.com/about-us).
- [ ] Confirm the entrance at [Chromatic Coffee](https://www.chromaticcoffee.com/pages/visit). Its website lists suites 20 and 10 at 460 Lincoln Ave. The guide uses the street address only.
- [ ] Review Voyager’s drinks by the cup. Its [published menu](https://voyagercraftcoffee.com/food-menu) describes the Manila and Cascade in growlers. Check availability with the café.

**Checks and limits**

All 38 records passed validation and all 13 automated tests passed. The 20 additions have 39 cited pages. All 50 distinct URLs across their websites and citations returned HTTP 200. I checked addresses against business pages, using [Visit San Jose](https://www.sanjose.org/listings/academic-coffee) for Academic and Milka’s website metadata for its street number. I matched pins to [OpenStreetMap points via OpenFreeMap](../README.md#review-café-data). I did not visit the cafés or confirm daily availability.

Desktop and mobile browser checks covered offline maps for all 12 cities, source links, regional paging, search, saved cafés and simulated nearby locations. The public Overpass endpoint denied requests from this environment. Online search and retry behavior were tested with simulated responses. The new directory and maps work independently of that service.

## Iteration 3: Find specialty coffee nearby

**December 12, 2026 · Draft for review**

**Find coffee near me** searches within two miles. **My taste** lets people choose what they like. The **For you** order explains matches to preferences and saved cafés. Distance breaks ties after coffee preferences and evidence.

**Specialty signals**

Eleven of the 18 guide entries have at least one recorded specialty signal. Green tags cover pour-over, on-site roasting, single origins, producer or seasonal sourcing, flights, experimental processing, and roast profiles. The signals come from existing notes. The other seven entries remain in the guide, since missing information does not indicate the quality of the coffee.

**Community discovery**

A separate online search, which runs only on request, uses a rounded location. OpenStreetMap results are labeled as community listings and can be saved for offline use. The app highlights explicit coffee practices and identifies listings whose specialty details are unknown. Outside the three bundled city maps, results use a list and directions. The [candidate review command](../README.md#collect-candidates-for-editorial-review) also works from a local export. No new businesses were added to the curated directory.

**Owner review**

- [ ] In Portland, choose **Single origin** and **Pour-over** under **My taste**. Confirm Coava ranks first and the card explains both matches.
- [ ] Turn on **Specialty signals only**. Review the five Portland matches and the criteria for including them.
- [ ] Try **Find coffee near me** and check whether two miles suits your area. Try the separate online search and compare a result with the business’s own website.

**Checks and limits**

All 11 automated tests passed. Chromium checks covered phone and desktop layouts, location denial, saved preferences, offline bookmarks and a simulated 506-result search. Results are grouped into pages of 12 with matching pins. The cloud network returned HTTP 403 for `overpass-api.de`. Online results, retries, and duplicate handling were tested with sample responses. Live coverage and business claims still need verification.

## Iteration 2: Check café data and show sources

**December 12, 2026 · Draft for review**

All 18 cafés and their IDs are unchanged. Portland has eight listings, San Francisco five, and New York five. Open the source count in a café’s details to see its recorded date and links. This exposes nine additional references that were previously hidden.

**What changed**

- The browser and [directory checker](../tools/check-data.mjs) now use the same checks for duplicate IDs and addresses, required fields, tags, dates, links, and map coverage. An invalid listing no longer prevents the rest of the directory from loading. If two entries conflict, the first valid one is shown.
- A missing listing keeps its bookmark. The bookmark reappears when the same ID returns.
- Records dated in the future or at least 90 days old get a review reminder. The 90-day interval is a suggested starting point.
- [Compare a proposed update](../README.md#review-café-data) before replacing the current directory. The comparison reports added cafés, changed fields, and removed IDs.

**Owner review**

- [ ] Open Heart Coffee Roasters and expand its two sources. Check the Burnside address and the recommendation against the business’s pages.
- [ ] Check whether the 90-day reminder suits the guide.
- [ ] Review the remaining addresses, pins, and offerings before changing any dates.

**Checks and limits**

All six automated data tests passed. The checker accepted all 18 entries and identified 27 distinct source links. A trial update reported additions, edits, and removals. An invalid draft failed as expected. Chromium displayed every source link offline at desktop and phone widths. Tests also covered filtering, sorting, partial data, and bookmark recovery.

The cloud network blocked access to Heart’s website. The dates came from the existing directory. The checks cover link format and map boundaries. Current menus, addresses, and exact storefront positions still need live verification.

## Iteration 1: Restore the café guide

**December 12, 2026 · Draft for review**

This iteration restores the missing front end for the 18 cafés in Portland, San Francisco, and New York. The directory and numbered map pins share search, filters, and sorting. Each café opens with a recommendation, website, directions, and a bookmark. The map is optional on smaller screens.

**Review**

- [ ] Search for Kerns in Portland, open Heart Coffee Roasters from the map, and save it.
- [ ] Reload and confirm the café appears under Saved. Switch cities and check that the map follows the directory.
- [ ] After the first full load, go offline and check the guide again.

**Checks and limits**

Chromium checks passed for desktop and phone layouts, all 18 detail views, offline reloads, bookmarks, and simulated location access and denial. The map checks covered 11 viewport sizes. Bookmarks stay in the current browser. External websites and directions require a connection.
