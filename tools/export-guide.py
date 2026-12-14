"""Build a portable HTML copy of Good Grounds from the same files the server uses."""

import argparse
import base64
import html
import json
import mimetypes
from pathlib import Path

PUBLIC = Path(__file__).resolve().parents[1] / "public"


def data_url(mime, data):
    return f"data:{mime};base64," + base64.b64encode(data).decode("ascii")


def asset(path):
    mime, _ = mimetypes.guess_type(path.name)
    return data_url(mime or "application/octet-stream", path.read_bytes())


def reading_copy():
    """Let basic document viewers show the directory even with scripts disabled."""
    cafes = json.loads((PUBLIC / "data/cafes.json").read_text(encoding="utf-8"))
    cards = []
    for cafe in sorted(cafes, key=lambda c: (c["city"], c["name"])):
        address = ", ".join(cafe[k] for k in ("address", "city", "state"))
        cards.append(f"""<article><div><h3>{html.escape(cafe["name"])}</h3>
          <p class="location">{html.escape(address)}</p>
          <p>{html.escape(cafe["description"])}</p></div></article>""")
    return f"""<noscript>
      <style>nav, .guide-button, .discovery, .toolbar, .directory {{ display: none }}</style>
      <h2>{len(cafes)} cafés by city</h2><div class="cards">{"".join(cards)}</div>
    </noscript>"""


def export_guide():
    # Data URLs have no parent directory. Give the modules a common namespace
    # so the browser can resolve their imports without a web server.
    imports = {}
    for path in sorted(PUBLIC.glob("*.js")):
        if path.name in {"sw.js", "register-sw.js", "precache.js"}:
            continue
        source = path.read_text(encoding="utf-8")
        source = source.replace('from "./', 'from "guide/')
        imports[f"guide/{path.name}"] = data_url("text/javascript", source.encode())

    resources = [PUBLIC / "data/cafes.json", PUBLIC / "map.css", *sorted((PUBLIC / "maps").glob("*.*"))]
    assets = {"./" + path.relative_to(PUBLIC).as_posix(): asset(path) for path in resources}
    page = (PUBLIC / "index.html").read_text(encoding="utf-8")
    # The local copy is already offline. Omit installation and network preload tags.
    omit = ('rel="manifest"', 'rel="preload"', 'src="./register-sw.js"')
    page = "\n".join(line for line in page.splitlines() if not any(tag in line for tag in omit))
    styles = (PUBLIC / "styles.css").read_text(encoding="utf-8")
    page = page.replace('<link rel="stylesheet" href="./styles.css">', f"<style>{styles}</style>")
    for folder in ("icons", "images", "fonts"):
        for path in (PUBLIC / folder).iterdir():
            key = f"./{folder}/{path.name}"
            if key in page:
                page = page.replace(key, asset(path))
    licenses = "\n".join(path.read_text(encoding="utf-8") for path in sorted((PUBLIC / "fonts").glob("*.txt")))
    scripts = f"""<script type="application/json" id="guide-assets">{json.dumps(assets)}</script>
  <script type="importmap">{json.dumps({"imports": imports})}</script>
  <script type="module">import "guide/app.js";</script>
  <template id="font-licenses">{html.escape(licenses)}</template>"""
    page = page.replace('<script type="module" src="./app.js"></script>', scripts)
    start = page.index("<noscript>")
    return page[:start] + reading_copy() + page[page.index("</noscript>") + len("</noscript>"):]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="new .html file outside public/")
    args = parser.parse_args()
    if args.output.suffix.lower() != ".html" or args.output.resolve().is_relative_to(PUBLIC):
        parser.error("choose an .html file outside public/")
    guide = export_guide()
    with args.output.open("x", encoding="utf-8") as output:
        output.write(guide)
