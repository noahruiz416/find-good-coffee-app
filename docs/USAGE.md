# Using Good Grounds

[Start the guide](../README.md#quick-start) or open the [handbook](http://127.0.0.1:8765/docs/) if the server is running.

## Find a café

Search for `pandan San Jose` to find Academic Coffee. Try `Sacramento pour over` to look for a brewing method in a different city. The order of the words doesn't matter.

The first time you open the guide, it searches **All cities**. After that, it remembers your last choice. If your search looks too narrow, check the city at the top.

### Choose a location

Pick a city to see its street map. **All cities**, **California** and **Bay Area, CA** cover more than one map, so they show a list. Switch back to **All cities** to keep your search and filters while widening the area.

**Near me** starts with cafés within two miles, closest first. If nothing turns up, **Show the nearest** sorts the whole directory by distance. Select **Update** after you move. Your exact position stays in memory until you close the page.

### Search and filter

Press `/` to focus the search field. **Clear search** or Escape in the field removes the words and keeps the city and filters.

Each filter narrows the results. Check the count on the button before you apply them. **Multi-roaster** means a café says it serves coffee from several roasters. **Any sign of specialty coffee** matches at least one sourcing, roasting or brewing tag. Tags describe the menu and sourcing practices.

To personalize the order, choose **For you** and open **Edit my taste**. Your choices come first, followed by cafés that share specialty tags with your bookmarks, then other cafés with specialty tags. Distance breaks ties if you've shared your location.

## Save cafés and keep notes

Open a café to get directions, visit its website or see what to order. Directions open in Apple Maps on iPhone and iPad, and Google Maps elsewhere.

Select the bookmark to save a café. Entering a visit date or typing a note also saves it. Notes can hold up to 1,000 characters. In **Saved**, switch between **Want to try** and **Visited**. A map appears when all the matches fit one city map.

Removing a directory café from **Saved** leaves its note and visit date on the device. A community listing may have no other copy. The guide asks before removing one with a note or visit.

### Move your notes to another browser

1. In the original browser, open **Saved → Back up or restore** and create a backup. The file contains your notes in plain text.
2. Open the guide in the new browser or installed app. Restore the file from the same menu.
3. Check a café you remember before clearing the old browser. If both copies have a note, the destination keeps its own. A restore that won't fit leaves your existing data in place.

Tabs that share storage pick up each other's edits. Another browser, hostname or port has separate storage. On iPhone, back up before moving from Safari to the Home Screen app. [Safari can clear data from sites you haven't used recently](https://webkit.org/tracking-prevention/#7-day-cap-on-all-script-writeable-storage).

## Before you go offline

Check the status beside **About**. **Ready offline** means the browser has a copy of the guide, including the maps. If a new version is waiting, close all guide and handbook windows, then reopen the guide. If the copy is incomplete, stay connected and reload. A Wi-Fi preview over plain HTTP needs [HTTPS hosting](publishing.md#publish-over-https) for offline use.

The [single-file export](../README.md#open-a-single-file) says **Offline file**. Export a new copy to pick up changes. Directions, external websites and community search need a connection in either version.

## Search OpenStreetMap

For more options near you, choose **Search OpenStreetMap** below the **Near me** results. This sends your position rounded to two decimal places to `overpass-api.de`. The browser uses your exact position to filter the response. A saved community café is a snapshot of that result.

Community listings come from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the ODbL. Coverage varies.
