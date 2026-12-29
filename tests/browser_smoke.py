"""Optional Playwright checks for a running guide on localhost or HTTPS.

Run python3 tests/browser_smoke.py [URL]. Set CHROMIUM_PATH to use a specific
browser binary. Each viewport gets a fresh profile and switches offline after
the first load.
"""

import argparse
import json
import os
import re
import shutil
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright


def check_handbook_entry(browser, url):
    # Start with a shared handbook link in a fresh profile, without opening the app.
    page = browser.new_page()
    page.goto(urljoin(url, "docs/?from=bookmark"))
    page.wait_for_function("!!navigator.serviceWorker?.controller", timeout=30000)
    page.context.set_offline(True)
    page.reload()
    expect(page.locator("#record")).to_be_visible()
    page.goto(urljoin(url, "docs/design.html?from=bookmark"))
    expect(page.locator("h1")).to_contain_text("Designing")
    page.locator('header a[href="../index.html"]').click()
    expect(page.locator("#city-button")).to_be_visible()
    status = page.locator("#offline-status")
    expect(status).to_have_text("Ready offline")
    # Losing one map should invalidate the status even with a controller.
    assert page.evaluate("""async () => {
        const key = (await caches.keys()).find(name => name.startsWith("good-grounds:"));
        const cache = await caches.open(key);
        const map = (await cache.keys()).find(request => request.url.endsWith(".svg") && request.url.includes("/maps/"));
        return cache.delete(map);
    }""")
    page.reload()
    expect(status).to_contain_text("Offline copy incomplete")
    page.close()
    print("Handbook-first offline navigation and cache loss passed")


def check_without_offline_storage(browser, url):
    page = browser.new_page()
    page.add_init_script("Object.defineProperty(navigator, 'serviceWorker', {value: undefined})")
    page.goto(url)
    expect(page.locator("#offline-status")).to_contain_text("Offline storage unavailable")
    expect(page.locator("article").first).to_be_visible()
    page.close()
    print("Browser without offline storage passed")


def choose_city(page, name):
    page.locator("#city-button").click()
    page.locator(f'[data-city="{name}"]').click()
    expect(page.locator("#city-label")).to_have_text(name or "All cities")


def check_guide(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 800}, has_touch=width < 800)
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.set_default_timeout(5000)
    find = page.locator
    search = find("#search")
    academic = find('[data-id="academic-second"]')

    page.goto(url, timeout=30000)
    page.wait_for_function("!!navigator.serviceWorker?.controller", timeout=30000)
    expect(find("#offline-status")).to_have_text("Ready offline")
    expect(find("#data-warning")).to_be_hidden()
    page.context.set_offline(True)

    # A first visit should support the hint and the README example immediately.
    expect(find("#city-label")).to_have_text("All cities")
    search.fill("horchata")
    expect(find("article").first).to_be_visible()
    search.press("Escape")
    expect(search).to_have_value("")
    expect(find("#clear-search")).to_be_hidden()
    search.fill("Dart Coffee Co.")
    expect(find("article").first).to_contain_text("Dart Coffee Co.")

    # An explicit city still survives reload. Widening via the picker keeps the query.
    choose_city(page, "Portland")
    page.reload()
    expect(find("#city-label")).to_have_text("Portland")
    search.fill("Dart Coffee Co.")
    expect(find("#search-all")).to_be_visible()
    choose_city(page, "")
    expect(search).to_have_value("Dart Coffee Co.")
    expect(find("article").first).to_contain_text("Dart Coffee Co.")
    search.clear()

    # The handbook uses the cached directory and ranking code, even offline.
    find("#guide-button").click()
    find('a[href="./docs/index.html"]').click()
    expect(find("#record")).to_be_visible()
    labels = find("#record option").all_text_contents()
    assert len(labels) == len(set(labels)), "Branch choices must be distinguishable"
    find("#record").select_option("academic-second")
    expect(find("#evidence")).to_contain_text("pandan")
    find('nav a[href="discovery.html"]').click()
    expect(find("#ranking li")).to_have_count(4)
    find("#taste").select_option(label="Roast profile")
    expect(find("#ranking li").first).to_contain_text("Heart Coffee Roasters")
    find("#bookmark").check()
    expect(find("#ranking")).to_contain_text("shares")
    find('nav a[href="design.html"]').click()
    expect(find("h1")).to_contain_text("Designing")
    find('nav a[href="architecture.html"]').click()
    expect(find("h1")).to_contain_text("offline")
    find('header a[href="../index.html"]').click()
    expect(find("#city-button")).to_be_visible()

    # Enter must select the sole matching city without reopening the dialog.
    find("#city-button").press("Enter")
    find("#city-search").fill("Pasadena")
    find("#city-search").press("Enter")
    expect(find("#panel")).to_be_hidden()
    expect(find("#city-label")).to_contain_text("Pasadena")

    # The map includes matches beyond the first page of cards.
    choose_city(page, "San Francisco")
    expect(find("#more")).to_be_visible()
    total = int(find("#result-count").inner_text().split()[0])
    expect(find(".coffee-carto-pin")).to_have_count(total)
    find("#more").click()
    expect(find(".coffee-carto-pin")).to_have_count(total)

    # Check the empty-string scope on reload and return from a later page.
    choose_city(page, "")
    page.reload()
    expect(find("#city-label")).to_have_text("All cities")
    expect(find("#view-toggle")).to_be_hidden()
    find("#more").click()
    expect(find("article")).to_have_count(24)
    search.fill("pandan san jose")
    expect(academic).to_be_visible()
    search.press("Enter")
    expect(search).not_to_be_focused()
    search.clear()
    expect(find("article")).to_have_count(12)

    # A late location callback must not supersede a subsequent city pick.
    page.evaluate("""navigator.geolocation.getCurrentPosition = success => {
        window.resolveLocation = () => success({coords: {latitude: 45.52, longitude: -122.67}});
    }""")
    find("#near-me").click()
    expect(find("#near-me")).to_have_text("Locating…")
    choose_city(page, "Sacramento")
    page.evaluate("window.resolveLocation()")
    expect(find("#city-label")).to_contain_text("Sacramento")
    expect(find("#near-me")).to_be_enabled()

    # A successful nearby lookup should last only for the current session.
    find("#near-me").click()
    page.evaluate("window.resolveLocation()")
    expect(find("#city-label")).to_have_text("Near me")
    expect(find("#near-me")).to_have_text("Update")
    page.reload()
    expect(find("#city-label")).to_contain_text("Sacramento")
    if not find("#map-panel").is_visible():
        find("#view-toggle").click()
    page.wait_for_function("document.querySelector('.coffee-carto-sheet').naturalWidth > 0")
    search.fill("sacramento pour over")
    expect(find('[data-id="temple-k"]')).to_be_visible()

    # Keep the query when widening beyond the current city.
    search.fill("pandan san jose")
    find("#search-all").click()
    expect(find("#city-label")).to_have_text("All cities")
    expect(search).to_have_value("pandan san jose")
    expect(academic).to_be_visible()

    # The badge counts filters, and clearing them keeps the search.
    find("#filter-button").click()
    for selector in ('[name="signals"]', '[value="Decaf"]', '[value="Espresso"]'):
        find("#panel " + selector).check()
    find("#panel form .primary").click()
    expect(find("#filter-count")).to_have_text("3")
    find("#clear-search").click()
    expect(search).to_be_focused()
    expect(search).to_have_value("")
    expect(find("#filter-count")).to_have_text("3")
    search.fill("pandan san jose")
    find("#filter-button").click()
    find("#panel form .actions button").first.click()
    expect(find("#panel form .primary")).to_have_text("Show 1 café")
    find("#panel form .primary").click()
    expect(find("#filter-count")).to_be_hidden()
    expect(search).to_have_value("pandan san jose")
    academic.locator(".bookmark").click()

    # Saved shows everything, with a map when it is all in one city.
    choose_city(page, "Sacramento")
    find("#nav-saved").click()
    expect(find("#saved-title")).to_be_visible()
    expect(find("#city-button")).to_be_hidden()
    expect(academic).to_be_visible()
    expect(find("#view-toggle")).to_be_visible()
    page.reload()
    expect(academic).to_be_visible()
    find("#nav-explore").click()
    expect(find("#city-label")).to_have_text("Sacramento")

    # Notes save as you type, bookmark the café, and survive a reload.
    choose_city(page, "Portland")
    heart = find('[data-id="heart-burnside"]')
    heart.locator(".details").click()
    find('.journal [name="been"]').check()
    find('.journal [name="note"]').fill("Order <the> washed Ethiopia")
    find("#panel .close").click()
    expect(heart.locator(".note")).to_have_text("“Order <the> washed Ethiopia”")
    expect(heart.locator(".details")).to_be_focused()
    page.reload()
    expect(heart.locator(".visited")).to_contain_text("Visited")

    # Clearing the box by mistake must not lose the date of an earlier visit.
    heart.locator(".details").click()
    find('.journal [name="visited"]').fill("2025-03-09")
    find("#panel .close").click()
    heart.locator(".details").click()
    find('.journal [name="been"]').uncheck()
    find('.journal [name="been"]').check()
    expect(find('.journal [name="visited"]')).to_have_value("2025-03-09")
    # A date corrected in the same sheet is the one that returns.
    find('.journal [name="visited"]').fill("2025-04-10")
    find('.journal [name="been"]').uncheck()
    find('.journal [name="been"]').check()
    expect(find('.journal [name="visited"]')).to_have_value("2025-04-10")
    find('.journal [name="visited"]').fill("2025-03-09")
    find("#panel .close").click()
    expect(heart.locator(".visited")).to_have_text("Visited Mar 9, 2025")
    find("#nav-saved").click()
    find('[data-view="visited"]').click()
    expect(find("article")).to_have_count(1)
    expect(heart).to_be_visible()
    find('[data-view="try"]').click()
    expect(academic).to_be_visible()
    expect(heart).to_be_hidden()
    if width < 620:
        box = find("nav").bounding_box()
        assert abs(box["y"] + box["height"] - 800) < 1, "Tab bar is not at the bottom"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Saved overflows the viewport"

    # With nothing nearby, offer the closest guide cafés instead of a dead end.
    find("#nav-explore").click()
    page.evaluate("""() => { navigator.geolocation.getCurrentPosition = success =>
        success({coords: {latitude: 39.53, longitude: -119.81}}); }""")
    find("#near-me").click()
    find("#nearest").click()
    expect(find("article").first).to_contain_text("Truckee")
    expect(find("#offline-status")).to_have_text("Ready offline")
    expect(find("#data-warning")).to_be_hidden()
    assert not errors, errors
    page.close()
    print(f"{width}px passed offline search, filters, map, location, bookmarks and notes")


def check_backup(browser, url):
    """Move saved data to a new profile, as when the web address changes."""
    page = browser.new_page(viewport={"width": 390, "height": 800})
    page.goto(url)
    choose_city(page, "Portland")
    page.locator('[data-id="heart-burnside"] .details').click()
    page.locator('.journal [name="note"]').fill("Order <the> Ethiopia")
    page.locator("#panel .close").click()
    expect(page.locator("#backup-button")).to_be_hidden()
    page.locator("#nav-saved").click()
    page.locator("#backup-button").click()
    with page.expect_download() as download:
        page.locator("#download-backup").click()
    backup = download.value.path()

    fresh = browser.new_page(viewport={"width": 320, "height": 800})
    fresh.goto(url)
    fresh.locator("#nav-saved").click()
    fresh.locator("#backup-button").click()
    fresh.locator("#backup-file").set_input_files({"name": "x.json", "mimeType": "application/json", "buffer": b"{}"})
    expect(fresh.locator("#toast")).to_contain_text("not a Good Grounds backup")
    fresh.locator("#backup-file").set_input_files(backup)
    expect(fresh.locator("#toast")).to_contain_text("1 café added")
    fresh.reload()
    expect(fresh.locator("article")).to_have_count(1)
    expect(fresh.locator(".note")).to_have_text("“Order <the> Ethiopia”")
    assert fresh.evaluate("document.documentElement.scrollWidth <= innerWidth")

    # A backup that does not fit must say so and leave everything as it was.
    before = fresh.evaluate("JSON.stringify(localStorage)")
    notes = {f"café-{i}": {"visited": "", "note": "x" * 1000} for i in range(6000)}
    large = {"app": "good-grounds", "version": 1, "saved": ["temple-k"], "journal": notes, "community": [], "tastes": []}
    fresh.locator("#backup-button").click()
    fresh.locator("#backup-file").set_input_files(
        {"name": "x.json", "mimeType": "application/json", "buffer": json.dumps(large).encode()})
    expect(fresh.locator("#toast")).to_contain_text("Nothing was changed")
    assert fresh.evaluate("JSON.stringify(localStorage)") == before
    fresh.locator("#panel .close").click()
    expect(fresh.locator("#toast")).to_be_visible()
    fresh.locator(".details").click()
    fresh.locator('.journal [name="note"]').fill("Still saving")
    fresh.reload()
    expect(fresh.locator(".note")).to_have_text("“Still saving”")
    fresh.close()
    page.close()
    print("Backup and restore passed")


def check_two_windows(browser, url):
    """Two tabs share one set of saved data. Neither may discard what the other saved."""
    context = browser.new_context()
    first, second = context.new_page(), context.new_page()
    for page in (first, second):
        page.goto(url)
        choose_city(page, "Portland")
    heart, other = '[data-id="heart-burnside"]', '[data-id="good-coffee-slabtown"]'

    # The second window has the same café open while the first one adds a note.
    second.locator(heart + " .details").click()
    first.locator(heart + " .details").click()
    first.locator('.journal [name="note"]').fill("From the first window")
    expect(second.locator('.journal [name="note"]')).to_have_value("From the first window")
    second.locator("#panel .close").click()
    expect(second.locator(heart + " .details")).to_be_focused()

    second.locator(other + " .bookmark").click()
    expect(first.locator(other + " .bookmark")).to_have_attribute("aria-pressed", "true")
    second.locator(other + " .details").click()
    second.locator('.journal [name="note"]').fill("From the second window")
    first.reload()
    expect(first.locator(heart + " .note")).to_have_text("“From the first window”")
    expect(first.locator(other + " .note")).to_have_text("“From the second window”")

    # A change to the open café from another window must not touch text being typed here.
    note = second.locator('.journal [name="note"]')
    note.press("End")
    note.press_sequentially(", today ")
    note.press("ArrowLeft")
    first.locator(other + " .bookmark").click()
    expect(second.locator("#panel .bookmark")).to_have_attribute("aria-pressed", "false")
    second.keyboard.type("!")
    expect(note).to_have_value("From the second window, today! ")

    # Even if the message about a change is late, a save must include that change.
    second.locator("#panel .close").click()
    second.evaluate("window.addEventListener('storage', event => event.stopImmediatePropagation(), true)")
    first.locator(heart + " .details").click()
    first.locator('.journal [name="note"]').fill("")
    first.locator("#panel .close").click()
    first.locator(heart + " .bookmark").click()
    second.locator(other + " .bookmark").click()
    second.locator(other + " .details").click()
    second.locator('.journal [name="note"]').fill("Last")
    first.reload()
    expect(first.locator(heart + " .bookmark")).to_have_attribute("aria-pressed", "false")
    expect(first.locator(heart + " .note")).to_have_count(0)
    expect(first.locator(other + " .note")).to_have_text("“Last”")
    context.close()
    print("Two open windows kept each other's changes and the text being typed")


def check_easily_lost(browser, url):
    """Say so when a note is full or when a community café would take its note out of view."""
    page = browser.new_page()
    page.goto(url)
    choose_city(page, "Portland")
    page.locator('[data-id="heart-burnside"] .details').click()
    page.locator('.journal [name="note"]').focus()
    expect(page.locator(".journal [role=status]")).to_be_hidden()
    page.evaluate("document.execCommand('insertText', false, 'word '.repeat(300))")
    expect(page.locator(".journal [role=status]")).to_contain_text("1,000 characters")
    page.evaluate("""() => {
        const osm = {type: 'node', id: 1, lat: 45.52, lon: -122.67, tags: {amenity: 'cafe', name: 'Test'}};
        localStorage['good-grounds.saved'] = '["osm-node-1"]';
        localStorage['good-grounds.community'] = JSON.stringify([osm]);
        localStorage['good-grounds.journal'] = '{"osm-node-1":{"visited":"","note":"Keep me"}}';
    }""")
    page.reload()
    page.locator("#nav-saved").click()
    expect(page.locator("article")).to_have_count(1)
    page.once("dialog", lambda dialog: dialog.dismiss())
    page.locator("article .bookmark").click()
    expect(page.locator("article")).to_have_count(1)
    page.once("dialog", lambda dialog: dialog.accept())
    page.locator("article .bookmark").click()
    expect(page.locator("article")).to_have_count(0)
    page.close()
    print("Full notes and community café removal give a warning")


def check_iphone(playwright, browser, url):
    """Chromium with an iPhone profile covers our logic. It cannot test Safari itself."""
    device = {k: v for k, v in playwright.devices["iPhone 13"].items() if k != "default_browser_type"}
    context = browser.new_context(**device)
    page = context.new_page()
    page.goto(url)
    page.locator("article").first.wait_for()
    assert page.evaluate("innerWidth") == 390, "Content is wider than the phone"
    page.locator("#install-button").click()
    expect(page.locator("#panel ol li")).to_have_count(4)
    page.locator("#panel .close").click()
    page.locator(".details").first.click()
    expect(page.locator(".actions .primary")).to_have_attribute("href", re.compile(r"^https://maps\.apple\.com/"))
    page.locator("#panel .close").click()
    page.locator("#city-button").click()
    expect(page.locator("#city-search")).not_to_be_focused()
    page.locator("#panel .close").click()

    choose_city(page, "Portland")
    # One damaged item must not hide or destroy the others.
    page.evaluate("""() => {
        localStorage['good-grounds.saved'] = '["heart-burnside"';
        localStorage['good-grounds.journal'] = '{"heart-burnside":{"visited":"","note":"Keep me"}}';
    }""")
    page.reload()
    expect(page.locator(".note")).to_have_text("“Keep me”")
    expect(page.locator("#toast")).to_contain_text("could not be read")
    assert page.evaluate("localStorage['good-grounds.saved.damaged']") == '["heart-burnside"'

    # Messages must show above an open sheet.
    page.evaluate("() => { navigator.share = () => Promise.reject(new Error('test')); }")
    page.locator(".details").first.click()
    page.locator("#panel .share").click()
    expect(page.locator("#panel > #toast")).to_have_text("This café could not be shared.")
    page.locator("#panel .close").click()

    # iOS shares the backup file, since Home Screen apps cannot reliably download one.
    page.evaluate("""() => {
        navigator.canShare = () => true;
        navigator.share = async data => { window.shared = await data.files[0].text(); };
    }""")
    page.locator("#nav-saved").click()
    page.locator("#backup-button").click()
    page.locator("#download-backup").click()
    page.wait_for_function("window.shared?.includes('Keep me')")
    context.close()

    context = browser.new_context(**device)
    context.add_init_script("Object.defineProperty(navigator, 'standalone', {value: true})")
    page = context.new_page()
    page.goto(url)
    expect(page.locator("article").first).to_be_visible()
    expect(page.locator("#install-button")).to_be_hidden()
    context.close()
    print("iPhone profile passed installation tip and Apple Maps directions")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", nargs="?", default="http://127.0.0.1:8765/")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or shutil.which("chromium"))
        check_handbook_entry(browser, args.url)
        check_without_offline_storage(browser, args.url)
        for width in (1360, 390, 320):
            check_guide(browser, args.url, width)
        check_backup(browser, args.url)
        check_two_windows(browser, args.url)
        check_easily_lost(browser, args.url)
        check_iphone(playwright, browser, args.url)
        browser.close()
