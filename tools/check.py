#!/usr/bin/env python3
"""Checks the pages: links, pictures, anchors, outside files, alt text and the site's address."""
import json, re, sys
from html.parser import HTMLParser
from pathlib import Path

root = Path(__file__).resolve().parent.parent
base = re.search(r"Sitemap: (.*)sitemap\.xml", (root / "robots.txt").read_text()).group(1)
may_link_to = ("mailto:", "https://www.apple.com/legal/privacy/", "https://reportaproblem.apple.com/", "https://docs.github.com/en/site-policy/")
problems = []


class Page(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.name, self.ids, self.links, self.files, self.levels, self.json, self.in_json = name, [], [], [], [], [], False
        self.feed((root / name).read_text())

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a: self.ids.append(a["id"])
        if tag == "a": self.links.append(a.get("href", ""))
        if tag == "link" and a.get("rel") != "canonical": self.files.append(a["href"])
        if tag in ("img", "script", "iframe") and "src" in a: self.files.append(a["src"])
        if "srcset" in a: self.files.append(a["srcset"])
        if tag == "img" and "alt" not in a: problems.append(f"{self.name}: picture without alt text: {a.get('src')}")
        if re.fullmatch("h[1-6]", tag): self.levels.append(int(tag[1]))
        if tag == "script" and a.get("type") == "application/ld+json": self.in_json = True
        for key in ("content", "href"):
            value = a.get(key, "")
            if value.startswith("http") and tag in ("meta", "link"):
                if not value.startswith(base): problems.append(f"{self.name}: another address: {value}")
                elif not (root / (value[len(base):] or "index.html")).exists(): problems.append(f"{self.name}: missing: {value}")

    def handle_endtag(self, tag):
        if tag == "script": self.in_json = False

    def handle_data(self, data):
        if self.in_json: json.loads(data)


pages = {p.name: Page(p.name) for p in root.glob("*.html")}
for name, page in pages.items():
    if len(set(page.ids)) != len(page.ids): problems.append(f"{name}: an id is used twice")
    if page.levels.count(1) != 1 or any(b - a > 1 for a, b in zip(page.levels, page.levels[1:])): problems.append(f"{name}: heading levels {page.levels}")
    for file in page.files:
        if "://" in file or not (root / file).exists(): problems.append(f"{name}: outside or missing file: {file}")
    for link in page.links:
        if link.startswith(may_link_to): continue
        target, _, anchor = link.partition("#")
        target = name if not target else "index.html" if target == "./" else target
        if target not in pages: problems.append(f"{name}: dead link: {link}")
        elif anchor and anchor not in pages[target].ids: problems.append(f"{name}: no such anchor: {link}")
for url in re.findall(r"<loc>(.*?)</loc>", (root / "sitemap.xml").read_text()) + re.findall(r"\]\((.*?)\)", (root / "llms.txt").read_text()):
    if not url.startswith(base) or not (root / (url[len(base):] or "index.html")).exists(): problems.append(f"sitemap or llms.txt: {url}")
for file in root.rglob("*"):
    if file.suffix in (".html", ".css", ".js", ".md", ".txt", ".xml", ".svg") and ".git" not in file.parts:
        text = file.read_text()
        if chr(0x2014) in text: problems.append(f"{file.name}: a long dash")
        if re.search("/" + "Users/|document\\.cookie|localStorage|sessionStorage|fetch\\(", text): problems.append(f"{file.name}: a home folder path, storage or a request")
        if "iPad" in text and file.name not in ("README.md", "check.py"): problems.append(f"{file.name}: iPad, and version 1 is for iPhone only")
publishers = {m for p in root.glob("*.html") for m in re.findall(r"© 2026 ([^.]+)\.|Both are made by ([^.]+)\.|\"publisher\": \{[^}]*\"name\": \"([^\"]+)\"", p.read_text())}
if len({"".join(m) for m in publishers}) != 1: problems.append(f"more than one publisher: {publishers}")
sample = root / "sample.first100"
if not sample.exists() or json.loads(sample.read_text()).get("format") != "first100-backup": problems.append("sample.first100 is missing or isn't a backup. App Review needs it")
print("\n".join(problems) or f"{len(pages)} pages are fine")
sys.exit(bool(problems))
