"""Optional Playwright checks for a running guide on localhost or HTTPS.

Run python3 tests/browser_smoke.py [URL]. Set CHROMIUM_PATH to use a specific
browser binary. Each viewport gets a fresh profile and switches offline after
the first load.
"""

import argparse
import os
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
    page.close()
    print("Handbook-first offline navigation passed")


def check_guide(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 800}, has_touch=width < 800)
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.set_default_timeout(5000)
    find = page.locator
    search = find("#search")
    chips = find("#active-filters .filter-chip")
    academic = find('[data-id="academic-second"]')

    def choose_city(name):
        find("#city-button").click()
        find(f'[data-city="{name}"]').click()
        expect(find("#city-label")).to_contain_text(name or "All cities")

    page.goto(url, timeout=30000)
    page.wait_for_function("!!navigator.serviceWorker?.controller", timeout=30000)
    expect(find("#data-warning")).to_be_hidden()
    page.context.set_offline(True)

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

    # Check the empty-string scope on reload and return from a later page.
    choose_city("")
    page.reload()
    expect(find("#city-label")).to_have_text("All cities")
    expect(find("#view-toggle")).to_be_hidden()
    find("#next").click()
    expect(find("#previous")).to_be_enabled()
    search.fill("pandan san jose")
    expect(academic).to_be_visible()
    search.clear()
    expect(find("#previous")).to_be_disabled()

    # A late location callback must not supersede a subsequent city pick.
    page.evaluate("""navigator.geolocation.getCurrentPosition = success => {
        window.resolveLocation = () => success({coords: {latitude: 45.52, longitude: -122.67}});
    }""")
    find("#near-me").click()
    choose_city("Sacramento")
    page.evaluate("window.resolveLocation()")
    expect(find("#city-label")).to_contain_text("Sacramento")
    expect(find("#near-me")).to_be_enabled()

    # A successful nearby lookup should last only for the current session.
    find("#near-me").click()
    page.evaluate("window.resolveLocation()")
    expect(find("#city-label")).to_have_text("Near me")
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

    find("#filter-button").click()
    for selector in ('[name="signals"]', '[value="Decaf"]', '[value="Espresso"]'):
        find("#panel " + selector).check()
    find("#panel form .primary").click()
    expect(chips).to_have_count(3)
    assert page.evaluate("document.body.scrollWidth <= innerWidth"), "Filters overflow the viewport"
    chips.filter(has_text="Decaf").press("Enter")
    expect(chips).to_have_count(2)
    expect(find(".filter-chip:focus")).to_have_count(1)
    find("#clear-filters").click()
    expect(chips).to_have_count(0)
    expect(find("#filter-button")).to_be_focused()
    expect(search).to_have_value("pandan san jose")
    academic.locator(".bookmark").click()

    # A city selected in Saved must not replace the remembered Explore scope.
    choose_city("Sacramento")
    find("#nav-saved").click()
    expect(find("#city-label")).to_have_text("All cities")
    choose_city("San Jose")
    expect(academic).to_be_visible()
    page.reload()
    expect(academic).to_be_visible()
    find("#nav-explore").click()
    expect(find("#city-label")).to_contain_text("Sacramento")
    expect(find("#data-warning")).to_be_hidden()
    assert not errors, errors
    page.close()
    print(f"{width}px passed offline search, filters, map, location and bookmarks")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", nargs="?", default="http://127.0.0.1:8765/")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or shutil.which("chromium"))
        check_handbook_entry(browser, args.url)
        for width in (1360, 390, 320):
            check_guide(browser, args.url, width)
        browser.close()
