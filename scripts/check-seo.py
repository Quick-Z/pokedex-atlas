"""Verify the HTML visitors and crawlers receive before JavaScript runs."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
out = root / "out"
site = "https://pokedexatlas.dpdns.org"
items = json.loads((root / "src/data/pokemon.json").read_text())
variants = json.loads((root / "src/data/variants.json").read_text())
paths = {"/pokemon/" + p["slug"] + "/": p for p in items}
variant_paths = {"/variants/form/" + v["slug"] + "/": v for v in variants}
def species_pixel(p):
    return "/pokemon-pixel/" + str(p["id"]) + ".svg"
def variant_pixel(v, shiny=False):
    return "/pokemon-pixel/forms/" + str(v["id"]) + ("-shiny" if shiny else "") + ".svg"
types = {t for p in items for t in p["types"]}
categories = {f"/type/{key}/" for key in types} | {f"/generation/{p['generation']}/" for p in items}
def group_slug(group):
    return {"Mega进化":"mega", "超极巨化":"gigantamax", "阿罗拉形态":"alola", "伽勒尔形态":"galar", "洗翠形态":"hisui", "帕底亚形态":"paldea", "霸主形态":"totem", "帽子形态":"cap", "伙伴形态":"starter", "华丽大赛形态":"contest", "性别形态":"gender", "特殊形态":"special", "原始形态":"origin"}[group]
variant_categories = {"/variants/"} | {f"/variants/group/{group_slug(v['group'])}/" for v in variants}
expected = set(paths) | set(variant_paths) | categories | variant_categories | {"/"}
assert len(paths) == 1025 and len(categories) == 27
assert f"Sitemap: {site}/sitemap.xml" in (out / "robots.txt").read_text()
assert 'content="noindex"' in (out / "404.html").read_text()
ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "i": "http://www.google.com/schemas/sitemap-image/1.1"}
entries = ET.parse(out / "sitemap.xml").getroot().findall("s:url", ns)
sitemap = {e.findtext("s:loc", namespaces=ns): e.findtext("i:image/i:loc", namespaces=ns) for e in entries}
assert len(entries) == len(expected) and set(sitemap) == {site + path for path in expected}


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.head = {}
        self.anchors = set()
        self.images = set()
        self.ids = set()
        self.blocks = []
        self.tag = None
        self.h1 = 0
        self.path = path
        self.feed((out / path.lstrip("/") / "index.html").read_text())

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        if tag == "a":
            dest = urlsplit(urljoin(site + self.path, a["href"]))
            if dest.netloc == urlsplit(site).netloc:
                self.anchors.add((dest.path, dest.fragment))
        if tag == "img":
            assert "alt" in a and a.get("width") and a.get("height"), self.path
            self.images.add(a["src"])
        if tag == "meta" and "content" in a:
            self.head[a.get("property", a.get("name"))] = a["content"]
        if tag == "link" and a.get("rel") == "canonical":
            assert "canonical" not in self.head, self.path
            self.head["canonical"] = a["href"]
        if tag == "h1":
            self.h1 += 1
        if tag == "title" or tag == "script" and a.get("type") == "application/ld+json":
            self.tag = tag

    def handle_data(self, data):
        if self.tag == "title":
            self.head["title"] = data
        if self.tag == "script":
            self.blocks.extend(json.loads(data)["@graph"])

    def handle_endtag(self, tag):
        if tag == self.tag:
            self.tag = None


titles, descriptions, ids, links = set(), set(), {}, {}
for path in sorted(expected):
    page = Document(path)
    meta = page.head
    assert page.h1 == 1 and "noindex" not in meta["robots"], path
    assert meta["canonical"] == meta["og:url"] == site + path, path
    assert meta["title"] == meta["og:title"] == meta["twitter:title"], path
    assert meta["description"] == meta["og:description"] == meta["twitter:description"], path
    assert meta["title"] not in titles and meta["description"] not in descriptions, path
    titles.add(meta["title"])
    descriptions.add(meta["description"])
    assert meta["og:image"] == meta["twitter:image"] and meta["og:image"].startswith(site + "/"), path
    for src in page.images | {urlsplit(meta["og:image"]).path}:
        assert (out / src.lstrip("/")).is_file(), (path, src)
    schemas = {obj["@type"] for obj in page.blocks}
    assert ("WebSite" if path == "/" else "BreadcrumbList") in schemas, path
    assert ("WebPage" if path in paths or path in variant_paths else "CollectionPage") in schemas, path
    ids[path], links[path] = page.ids, page.anchors
    if path in paths:
        p = paths[path]
        assert p["zhName"] in meta["title"] and p["name"] in meta["title"], path
        image = species_pixel(p)
        assert image in page.images and sitemap[site + path] == site + image == meta["og:image"], path
        assert (f"/generation/{p['generation']}/", "") in page.anchors, path
        assert all((f"/type/{t}/", "") in page.anchors for t in p["types"]), path
    if path in variant_paths:
        v = variant_paths[path]
        assert v["zhName"] in meta["title"] and variant_pixel(v) in page.images and variant_pixel(v, True) in page.images, path

for source, anchors in links.items():
    for dest, fragment in anchors:
        assert dest in expected and (not fragment or fragment in ids[dest]), (source, dest, fragment)
assert categories <= {url for url, _ in links["/"]}
assert "/variants/" in {url for url, _ in links["/"]}
for path, p in paths.items():
    assert (path, "") in links[f"/generation/{p['generation']}/"], path
    assert all((path, "") in links[f"/type/{t}/"] for t in p["types"]), path
for path, v in variant_paths.items():
    assert (path, "") in links["/variants/"], path
print(f"SEO OK — {len(titles)} unique pages, {len(paths)} species, {len(variant_paths)} variants, {sum(map(len, links.values()))} links.")
