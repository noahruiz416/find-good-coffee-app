# Good Grounds release notes

## Iteration 11 — Debugging before first use

**December 26, 2026 · Draft for review**

- **Safer saved data:** One damaged item no longer hides the rest or lets the next save overwrite them. The app keeps a copy of anything it can’t read.
- **Near me** shows “Locating…” while it waits for your position.
- **Choosing a city** on a phone no longer opens the keyboard over the list.
- **Return** in the search field closes the keyboard.
- **Messages** now appear above an open sheet.

**Owner review**

- [ ] Publish the guide, add it to an iPhone Home Screen and try Near me with location allowed and denied.
- [ ] Add a note, close the app fully and reopen it in airplane mode.

**Checks and limits**

The app was run in WebKitGTK 2.52.6, which shares Safari’s engine. The list, map, notes, filters and city picker worked. So did a reload with the server stopped. A sweep at 320 pixels opened all 108 cafés and every city map. The JavaScript, export, directory and Chromium checks passed, with new tests for the fixes above. The single-file export opened with its font.

WebKitGTK is not iOS. Home Screen installation, the iPhone keyboard, the location prompt, the share sheet and the publishing workflow still need a real device or a first run. Café hours and websites were not rechecked.

## Iteration 10 — Less template, more guide

**December 26, 2026 · Draft for review**

An audit against [a designer’s guide to AI defaults](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c), [a list of common tells](https://raw.githubusercontent.com/referodesign/refero_skill/f78b4eccf112d7a179b92afeafdd7e8684560ac2/references/anti-ai-slop.md) and Apple’s guidance on [lists](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) and [layout](https://developer.apple.com/design/human-interface-guidelines/layout).

- **The writing leads.** Each café in the list opens with the first line of its note in place of a row of tags. Tags moved to the café’s page.
- **No more cards.** Cafés sit in a plain ruled list. On a phone the map runs edge to edge.
- **A typeface with a reason.** Titles use [Barlow](https://github.com/jpt/barlow), which draws on California’s highway signs and license plates. 95 of the 108 cafés are in California. It’s one 21 KB file, stored with the app under the SIL Open Font License. Everything else uses the system font.
- **Color means something.** Rust marks the main action, saved cafés, map pins and active controls. Other icons and links are plain.
- **One main action.** Directions is the only filled button on a café’s page.
- **Plainer words.** Search suggests a real search. The filter button says how many cafés it will show. About and the empty screens were rewritten.

Café records, bookmarks, notes and tastes are unchanged.

**Owner review**

- [ ] Skim a city’s list. Do the opening lines help you choose?
- [ ] Decide whether you like Barlow for titles.
- [ ] Press and hold a café on an iPhone. The row should highlight.
- [ ] Read About and edit anything that doesn’t sound like you.

**Checks and limits**

Nineteen JavaScript tests, two export tests and the directory validator passed. Chromium checks passed at 1360, 390 and 320 pixels and with an iPhone profile. Light and dark screenshots were reviewed. Two of the articles found during research were blocked and weren’t used. Safari, a physical iPhone and the publishing workflow remain unchecked.

## Iteration 9 — Say it once

**December 26, 2026 · Draft for review**

A redesign that takes its cues from Dila and Vibe: one large title, the system font, plain cards, one accent color and sheets that slide up on a phone. It follows the device’s light or dark setting.

| Before | Now |
| --- | --- |
| City in a button, a heading and a map caption | The city is the title. Tap it to change it. |
| Cards with a number, description and tag pills | Name, neighborhood and one line of what it’s known for |
| Quick filters, filter chips and a filter menu | One filter button with a count |
| Previous and Next | Show more |
| Installation banner | A link at the bottom of the list |
| Three custom font files and a hero image | The device’s own font and no image |

Near me now sorts by distance. My taste moved under the **For you** sort. Saved no longer has its own city picker; use search, which accepts city names. Map pins no longer have numbers; tap one to open the café. Bookmarks, notes, tastes and all 108 café records are unchanged. This replaces the layout and installation tip described in iteration 8.

**Owner review**

- [ ] On a phone, change the city, open a café, add a note and find it again in Saved.
- [ ] Switch the phone between light and dark, and open a map in each.
- [ ] Sort by **For you** and select **Edit my taste**. Check that it’s easy enough to find.
- [ ] Decide whether you miss anything that was removed.

**Checks and limits**

Nineteen JavaScript tests, two export tests and the directory validator passed. Chromium checks passed at 1360, 390 and 320 pixels and with an iPhone profile, including a new check that content never exceeds the screen width. Light and dark screenshots were reviewed. Safari, a physical iPhone and the publishing workflow remain unchecked.

## Iteration 8 — iPhone app feel and a visit journal

**December 26, 2026 · Draft for review**

- **Phone layout:** Explore and Saved move to a tab bar at the bottom, clear of the home indicator. The page also respects the notch in landscape.
- **Installation:** iPhones see a dismissible tip with Add to Home Screen steps. Android browsers that support it get their own install prompt. The tip stays hidden in the installed app.
- **Visit journal:** Mark a café as visited, set the date and write a note. Entries save as you type. Saved can show All, Want to try or Been there.
- **Near me:** When no café is within two miles, one tap lists the nearest guide cafés.
- **Share and directions:** Share a café from its details. Directions open Apple Maps on iPhone and iPad.
- **Hosting:** A manually started GitHub Pages workflow can publish the guide over HTTPS, which installation requires. Nothing has been published.

The café directory, maps and existing bookmarks are unchanged.

**Owner review**

- [ ] Choose a host. For GitHub Pages, follow [Use on a phone](README.md#use-on-a-phone). The published site is public.
- [ ] On an iPhone, open the HTTPS address in Safari, follow the tip and launch the app from the Home Screen. Check the tab bar and the top of the page.
- [ ] In the installed app, mark a café visited, add a note, close the app fully and reopen it.
- [ ] After one complete online load, switch on airplane mode and open a city map.
- [ ] Try Near me, Share and Directions.

**Checks and limits**

Nineteen JavaScript tests, two export tests and the directory validator passed. Chromium checks passed at 1360, 390 and 320 pixels, covering offline use, search, maps, bookmarks, notes and the nearest-café fallback. An iPhone profile in Chromium covered the tip and Apple Maps links. The same checks passed from a subfolder, as GitHub Pages would serve it.

Not yet checked: Safari, a physical iPhone, Android’s install prompt, the native share sheet and the publishing workflow. Visits and notes have no backup or sync. On iOS, data in Safari may not carry over to the Home Screen app. This is not an App Store release.

## Iteration 7 — Search across cities and tasting notes

**December 13, 2026 · Draft for review**

Choose **All cities** to search 108 cafés across 47 cities. Combine a place with a drink, flavor or brewing method in any order. **Search all cities** expands an empty local search while keeping the query and filters. Explore remembers your manual city or region selection. Nearby coordinates stay in memory.

The more compact header leaves room for results. Remove filters directly above the list, or clear several at once. Pagination now sits below the results. Keyboard focus follows the results heading after a page change and stays with a bookmarked café when recommendations reorder. A delayed location response can no longer overwrite a newer manual city choice.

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

## Iteration 6 — California expansion

**December 13, 2026 · Draft for review**

The guide now has 88 locations. California accounts for 75 across 38 cities. This draft adds 50 locations in 28 more cities and preserves the 38 existing records and IDs. Counts refer to physical locations. Several roasters have more than one café.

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

All 88 records passed the directory validator. The 50 additions cite 93 distinct source pages. All 121 distinct website and citation URLs loaded during review. Names and street addresses were checked against business sources and pins matched to [OpenStreetMap data via OpenFreeMap](README.md#review-café-data). Seasonal offerings, event schedules and current opening status can change. This is a selection of cafés, with gaps in rural communities and suburbs.

Fourteen JavaScript tests and two export tests passed. Browser checks covered offline maps, statewide paging, city search, saves and the portable HTML contents at three screen widths. The cloud browser restricts direct navigation to local files. Device-specific download behavior remains unverified.

## Iteration 5 — Open the guide offline

**December 13, 2026 · Draft for review**

The [portable export](README.md#open-a-single-file) packages the full guide as one HTML file. It uses the same café records, maps and app code as the served version. Basic viewers that disable JavaScript can show the directory by city. All 38 records and bookmark IDs are unchanged.

The separate review PDF includes the Sacramento and Bay Area screenshots, the 20 cafés from iteration 4, 39 source links and 20 map pins. The workbook remains available for recording decisions. Chromatic’s suite and Voyager’s by-the-cup menu still need confirmation.

**Owner review**

- [ ] Save **Good-Grounds-Offline.html** and open it in a current browser. Choose Sacramento and confirm the eight cafés appear offline.
- [ ] Choose Bay Area, search for Oakland and open a recommendation. Try saving a café, then reopen the same file in the same browser to check whether your device keeps bookmarks.
- [ ] Open **Cafe-Review.pdf** and compare the Sacramento and Bay Area additions with their linked sources.

**Checks and limits**

All 13 JavaScript tests and both export tests passed. Offline browser tests of the HTML contents covered all 12 cities at three screen widths, including maps, search, regional pages and saves. With scripts disabled, all 38 cafés appeared in the reading copy. The served guide also passed its offline browser checks. The six-page PDF was checked for all 20 names, addresses and 59 links.

Cloud browser policy blocked direct navigation to local files. I loaded the exported contents into an offline browser for testing. Opening a downloaded attachment on your device remains unverified. Some viewers block interactive HTML, and local bookmark storage varies by browser. Websites, map links and online search need a connection. Rebuild the portable copy after guide updates.

## Iteration 4 — Sacramento and the Bay Area

**December 12, 2026 · Draft for review**

The guide grew from 18 to 38 cafés. Eight additions are in Sacramento and 12 are in the Bay Area. All 18 previous entries and their bookmark IDs are unchanged. These are new to the guide. Opening dates were not a selection criterion.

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

All 38 records passed validation and all 13 automated tests passed. The 20 additions have 39 cited pages. All 50 distinct URLs across their websites and citations returned HTTP 200. I checked addresses against business pages, using [Visit San Jose](https://www.sanjose.org/listings/academic-coffee) for Academic and Milka’s website metadata for its street number. I matched pins to [OpenStreetMap points via OpenFreeMap](README.md#review-café-data). I did not visit the cafés or confirm daily availability.

Desktop and mobile browser checks covered offline maps for all 12 cities, source links, regional paging, search, saved cafés and simulated nearby locations. The public Overpass endpoint denied requests from this environment. Online search and retry behavior were tested with simulated responses. The new directory and maps work independently of that service.

## Iteration 3 — Find specialty coffee nearby

**December 12, 2026 · Draft for review**

**Find coffee near me** searches within two miles. **My taste** lets people choose what they like. The **For you** order explains matches to preferences and saved cafés. Distance breaks ties after coffee preferences and evidence.

**Which cafés stand out**

Eleven of the 18 guide entries have at least one recorded specialty signal. Green tags cover pour-over, on-site roasting, single origins, producer or seasonal sourcing, flights, experimental processing, and roast profiles. The signals come from existing notes. The other seven entries remain in the guide. Missing information says nothing about the quality of a cup.

**Community discovery**

People can separately request an online search using a rounded location. OpenStreetMap results are labeled as community listings. The app highlights explicit coffee practices and identifies listings whose specialty details are unknown. People can save them for offline use. Outside the three bundled city maps, results use a list and directions. The [candidate review command](README.md#collect-candidates-for-editorial-review) also works from a local export. No new businesses were added to the curated directory.

**Owner review**

- [ ] In Portland, choose **Single origin** and **Pour-over** under **My taste**. Confirm Coava ranks first and the card explains both matches.
- [ ] Turn on **Specialty signals only**. Review the five Portland matches and the criteria for including them.
- [ ] Try **Find coffee near me** and check whether two miles suits your area. Try the separate online search and compare a result with the business’s own website.

**Checks and limits**

All 11 automated tests passed. Chromium checks covered phone and desktop layouts, location denial, saved preferences, offline bookmarks and a simulated 506-result search. Results are grouped into pages of 12 with matching pins. The cloud network returned HTTP 403 for `overpass-api.de`. Online results, retries, and duplicate handling were tested with sample responses. Live coverage and business claims still need verification.

## Iteration 2 — Check café data and show sources

**December 12, 2026 · Draft for review**

All 18 cafés and their IDs are unchanged. Portland has eight listings, San Francisco five, and New York five. Open the source count in a café’s details to see its recorded date and links. This exposes nine additional references that were previously hidden.

**What changed**

- The browser and [directory checker](tools/check-data.mjs) now use the same checks for duplicate IDs and addresses, required fields, tags, dates, links, and map coverage. A bad listing no longer breaks the rest of a readable directory. If two entries conflict, the first valid one is shown.
- A missing listing keeps its bookmark. The bookmark reappears when the same ID returns.
- Records dated in the future or at least 90 days old get a review reminder. The 90-day interval is a suggested starting point.
- [Compare a proposed update](README.md#review-café-data) before replacing the current directory. The comparison reports added cafés, changed fields, and removed IDs.

**Owner review**

- [ ] Open Heart Coffee Roasters and expand its two sources. Check the Burnside address and the recommendation against the business’s pages.
- [ ] Check whether the 90-day reminder suits the guide.
- [ ] Review the remaining addresses, pins, and offerings before changing any dates.

**Checks and limits**

All six automated data tests passed. The checker accepted all 18 entries and identified 27 distinct source links. A trial update reported additions, edits, and removals. An invalid draft failed as expected. Chromium displayed every source link offline at desktop and phone widths. Tests also covered filtering, sorting, partial data, and bookmark recovery.

The cloud network blocked access to Heart’s website. The dates came from the existing directory. The checks cover link format and map boundaries. Current menus, addresses, and exact storefront positions still need live verification.

## Iteration 1 — Restore the café guide

**December 12, 2026 · Draft for review**

Restored the missing front end for the 18 cafés in Portland, San Francisco, and New York. The directory and numbered map pins share search, filters, and sorting. Each café opens with a recommendation, website, directions, and a bookmark. The map is optional on smaller screens.

**Review**

- [ ] Search for Kerns in Portland, open Heart Coffee Roasters from the map, and save it.
- [ ] Reload and confirm the café appears under Saved. Switch cities and check that the map follows the directory.
- [ ] After the first full load, go offline and check the guide again.

**Checks and limits**

Chromium checks passed for desktop and phone layouts, all 18 detail views, offline reloads, bookmarks, and simulated location access and denial. The map checks covered 11 viewport sizes. Bookmarks stay in the current browser. External websites and directions require a connection.
