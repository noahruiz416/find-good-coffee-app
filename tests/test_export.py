"""Check the portable guide without installing a browser or any packages."""

import base64
import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def unpack(url):
    return base64.b64decode(url.split(",", 1)[1], validate=True)


class PortableGuideTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "guide.html"
            subprocess.run([sys.executable, ROOT / "tools/export-guide.py", target], check=True)
            cls.page = target.read_text(encoding="utf-8")

    def test_all_maps_and_directory_are_included(self):
        assets = json.loads(re.search(r'id="guide-assets">(.+?)</script>', self.page).group(1))
        for path in [PUBLIC / "data/cafes.json", PUBLIC / "css/map.css", *(PUBLIC / "maps").glob("*")]:
            key = "./" + path.relative_to(PUBLIC).as_posix()
            self.assertEqual(path.read_bytes(), unpack(assets[key]), key)
        reading_copy = self.page.split("<noscript>")[1].split("</noscript>")[0]
        self.assertEqual(reading_copy.count("<article>"), len(json.loads(unpack(assets["./data/cafes.json"]))))

    def test_all_local_imports_resolve_without_a_server(self):
        imports = json.loads(re.search(r'type="importmap">(.+?)</script>', self.page).group(1))["imports"]
        self.assertIn('import "guide/app.js"', self.page)
        self.assertIn("guide/app.js", imports)
        for url in imports.values():
            for name in re.findall(r'''from\s+["']([^"']+)["']''', unpack(url).decode()):
                self.assertIn(name, imports)
        self.assertNotRegex(self.page, r'(?:src=|href=|url\()"\.\.?/')
        self.assertNotIn("register-sw.js", self.page)
