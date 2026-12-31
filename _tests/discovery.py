"""Run python3 _tests/discovery.py from the root.

Use --history in a full clone to flag pages changed after their sitemap date.
Use --live after publishing to verify what is actually served, without redirects.
"""
import argparse
import json
import re
import subprocess
from datetime import date, datetime
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import HTTPRedirectHandler, build_opener
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

HOST = "https://xiaozihao.github.io/"
LANGS = {"en": "", "zh-CN": "zh/", "ja": "ja/", "x-default": ""}
CASES = ("work/x-agent/", "work/tavi/", "work/xerpaai/", "work/morning-tab/", "work/xpense/")
SERVICES = ("services/fde/", "services/seo-geo/")
SECTIONS = ("", "cv/", "blog/") + CASES + SERVICES
EXPECTED = {HOST + prefix + page for prefix in LANGS.values() for page in SECTIONS}
PERSON = HOST + "#zihao-xiao"
XPENSE_COMMIT = "https://github.com/xagentAI/xpense/commit/c382908a06f78ad359ea2035a0d5f9f107479ed1"
ROLE_LABELS = {
    "en": ("AI Engineer", "AI Agent Engineer", "AI Product Engineer", "Web3 Engineer"),
    "zh-CN": ("AI 工程师", "AI Agent 工程师", "AI 产品工程师", "Web3 工程师"),
    "ja": ("AIエンジニア", "AIエージェントエンジニア", "AIプロダクトエンジニア", "Web3エンジニア"),
}


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.links = []
        self.meta = {}
        self.anchor = None
        self.feed(source)
        self.graph = json.loads(re.search(
            r'<script type="application/ld\+json">(.*?)</script>', source, re.S
        )[1])

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("a", "link"):
            self.links.append(a)
        if tag == "a":
            self.anchor = a
            self.anchor["text"] = ""
        if tag == "meta":
            self.meta[a.get("name") or a.get("property")] = a.get("content", "")

    def handle_data(self, data):
        if self.anchor is not None:
            self.anchor["text"] += data

    def handle_endtag(self, tag):
        if tag == "a":
            self.anchor = None


def timestamp(value):
    # A date alone passes ISO date parsing but is invalid for Google's ProfilePage.
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    assert "T" in value and parsed.utcoffset() is not None, value
    return parsed


def project_id(slug):
    return HOST + "work/" + slug + "/#project"


PROJECTS = {"X-Agent": "x-agent", "Tavi": "tavi", "XerpaAI": "xerpaai",
            "Morning Tab": "morning-tab", "Xpense": "xpense"}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def check_live():
    client = build_opener(NoRedirect)
    for path, mime in [('robots.txt', 'text/plain'), ('sitemap.txt', 'text/plain'),
                       ('sitemap.xml', 'application/xml')]:
        with client.open(HOST + path, timeout=20) as response:
            assert response.status == 200, path
            assert response.headers.get_content_type() == mime, path
            assert response.read() == Path(path).read_bytes(), f"Stale public file: {path}"
    for url in sorted(EXPECTED):
        with client.open(url, timeout=20) as response:
            assert response.status == 200, url
            assert 'noindex' not in response.headers.get('X-Robots-Tag', '').lower(), url
            assert response.read() == Path(url[len(HOST):] + 'index.html').read_bytes(), url
    print('PASS public robots, both sitemaps and all canonical pages match this checkout')


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--history', action='store_true')
parser.add_argument('--live', action='store_true')
options = parser.parse_args()
robots = RobotFileParser()
robots.parse(Path("robots.txt").read_text().splitlines())
for path in ('sitemap.xml', 'sitemap.txt'):
    assert robots.can_fetch('Googlebot', HOST + path), path
assert set(robots.site_maps()) == {HOST + "sitemap.xml", HOST + "sitemap.txt"}
xml = ElementTree.parse("sitemap.xml").getroot()
text = Path("sitemap.txt").read_text().splitlines()
assert len(xml) == len(text) == len(EXPECTED)
assert {u.findtext("{*}loc") for u in xml} == set(text) == EXPECTED
titles = set()
profile_links = Page(Path("index.html").read_text()).graph["mainEntity"]["sameAs"]
for node in xml:
    url = node.findtext("{*}loc")
    for agent in ("Googlebot", "bingbot", "OAI-SearchBot", "PerplexityBot", "Perplexity-User"):
        assert robots.can_fetch(agent, url), (agent, url)
    path = url[len(HOST):]
    modified = date.fromisoformat(node.findtext("{*}lastmod"))
    if options.history:
        # Ignore script-only releases. Review substantive text edits before publishing.
        changed = subprocess.check_output([
            'git', 'log', '-1', '--format=%cs', '-G', '<(p|h[1-6]|li|summary|dd|dt|article)( |>)',
            '--', path + 'index.html'
        ], text=True).strip()
        assert changed and modified >= date.fromisoformat(changed), (url, modified, changed)
    section = next((p for p in SECTIONS if p and path.endswith(p)), "")
    html = Path(path + "index.html").read_text()
    assert ('/world/sky/reading.css' if section else '/world/sky/home.css') in html, url
    page = Page(html)
    d = page.graph
    title, = re.findall(r"<title>(.*?)</title>", html, re.S)
    assert unescape(title) == d["name"], url
    for key in ("robots", "googlebot"):
        directives = page.meta.get(key, "").lower().replace(" ", "").split(",")
        assert not {"noindex", "none", "nosnippet", "max-snippet:0"}.intersection(directives), url
    assert d["url"] == url
    updated = timestamp(d["dateModified"])
    assert updated.date() <= modified, url
    if section in CASES:
        assert timestamp(d["datePublished"]) <= updated, url
        assert d["about"]["@id"] == project_id(section.split("/")[1]), url
    if section in ("", "cv/"):
        projects = {m["name"]: m.get("@id") for m in d["mentions"] if m["name"] in PROJECTS}
        assert projects == {name: project_id(slug) for name, slug in PROJECTS.items()}, url
    assert [l["href"] for l in page.links if l.get("rel") == "canonical"] == [url]
    expected = {k: HOST + v + section for k, v in LANGS.items()}
    assert {e.get("hreflang"): e.get("href") for e in node.findall("{*}link")} == expected
    assert {l["hreflang"]: l["href"] for l in page.links
            if l.get("hreflang") and l.get("rel") == "alternate"} == expected
    for key, field in [("title", "name"), ("description", "description")]:
        assert d[field] == page.meta["og:" + key] == page.meta["twitter:" + key], url
    assert "SocialMediaPosting" not in json.dumps(d), url
    if path == "ja/":
        bio = html.split('id="results">')[1].split('</section>')[0]
        assert all(word in bio for word in ("AIエンジニア", "Web3エンジニア", "X-Agent", "Tavi", "Xpense"))
        assert html.count('id="hire"') == 1
        assert len([a for a in page.links if a.get("href","").startswith("mailto:xiaozihao92@gmail.com?subject=")]) == 3
    elif path.startswith("ja/"):
        assert any(a.get("href") == "/ja/#hire" for a in page.links), url
    titles.add(d["name"])
    person = d["author"] if section == "blog/" or section in CASES + SERVICES else d["mainEntity"]
    assert person["@id"] == PERSON and "Haozi" in person["alternateName"]
    assert person["jobTitle"] == "AI Agent Tech Lead" and person["name"] == "Zihao Xiao", url
    assert set(person["sameAs"]) == set(profile_links), url
    assert "Haozi" in html.split("<body")[1], url
    base = "/" + (path[:-len(section)] if section else path)
    if section in CASES or section == "blog/":
        assert [a["href"] for a in page.links if a.get("rel") == "author"] == [HOST + base[1:]], url
    destinations = {a["href"] for a in page.links if not a.get("rel") and "href" in a}
    qiita = "https://qiita.com/lessthanno/items/ff3b2ed1fe938a7a1ce1"
    assert qiita.split("/items/")[0] in person["sameAs"]
    assert "https://zenn.dev/lessthanno" in person["sameAs"]
    links = {a.get("href", "") for a in page.links}
    if section in ("", "cv/") or path in ("ja/blog/", "ja/services/fde/"):
        assert base + "work/xpense/#retry-lab" in links, url
    if path == "ja/":
        assert "/ja/work/x-agent/#collaboration" in links and "/ja/work/morning-tab/#tests" in links
        assert all(term in html.split("<body")[1] for term in ("業務委託", "リモート"))
    sources = set(d.get("citation", []) + d.get("relatedLink", []))
    japanese = ("https://qiita.com/", "https://zenn.dev/")
    medium = "https://xagentai.medium.com/"
    if not section:
        active = html.split('<body class="portfolio">',1)[1]
        assert '/world/sky/home.js' in html and '/world/sky/home.css' in html, url
        assert 'class="sky"' in active and 'id="projects"' in html and 'id="overlay"' in html, url
        assert '/world/game/' not in html and '/world/tape/player.js' not in html
        assert all(f'href="{base}work/{slug}/"' in active for slug in ('x-agent','tavi','xpense')), url
        assert all(term in active for term in ('Zihao Xiao', '肖子浩', 'Haozi', 'Web3', 'id="zihao-xiao"', XPENSE_COMMIT)), url
        assert 'AI-first' in active or 'AIファースト' in active
        assert re.search(r'(about |約|约 ?)10(?!\d)', active), url
        for project, article in (("x-agent", "db08d5ef80e3"), ("tavi", "f91c5392e584")):
            card, = (row for row in re.findall('<div class="refs">(.*?)</div>', html, re.S)
                     if f'data-open-screen="{project}"' in row)
            assert f'href="{base}work/{project}/"' in card and "data-open-screen" in card, url
            if base == "/ja/":
                assert "zenn.dev/lessthanno/" in card and "qiita.com/lessthanno/" in card, url
            else:
                assert medium in card and article in card and 'hreflang="en"' in card, url
    if section == "cv/":
        assert not any("/blog/#" in href for href in links | sources), url
    # A single Japanese wallet note was published on two platforms. The
    # translated Medium reading lists stay intact; this is a separate reference.
    wallet = "https://qiita.com/lessthanno/items/9455bd573e0f3582cf44"
    mirror = "https://zenn.dev/lessthanno/articles/176119b9f67840"
    wallet_pages = section in ("", "blog/", "work/xpense/")
    pair = {wallet, mirror} if wallet_pages else set()
    if wallet_pages:
        assert pair <= sources, url
        for ref in pair:
            link, = [a for a in page.links if a.get("href") == ref]
            assert link.get("hreflang") == "ja", url
        assert 'datetime="2026-12-23T14:06:08+09:00"' in html, url
        if base == "/ja/" and section == "blog/":
            collection = d["mainEntity"]["itemListElement"]
            evidence, = [x["item"] for x in collection if x["url"] in pair]
            card = html.split('id="usdc-units">', 1)[1].split('</article>', 1)[0]
            assert all(f'href="{ref}"' in card for ref in pair), url
        elif base != "/ja/":
            evidence, = [x for x in d["mentions"] if x.get("url") in pair]
            card = html.split(' wallet-reading"', 1)[1].split('</div>', 1)[0]
            assert all(f'href="{ref}"' in card for ref in pair), url
        else:
            evidence = None
        if evidence:
            assert evidence["url"] == wallet and evidence["sameAs"] == [mirror], url
            assert evidence["datePublished"] == "2026-12-22T13:29:49+09:00"
            assert evidence["publication"]["startDate"] == "2026-12-23T14:06:08+09:00"
            assert evidence["author"]["@id"] == PERSON and evidence["inLanguage"] == "ja"
    if base != "/ja/":
        author_profiles = {p for p in profile_links if p.startswith(japanese)} if not section else set()
        assert {h for h in links | sources if h.startswith(japanese)} == pair | author_profiles, url
        if section in ("", "cv/", "blog/", "work/x-agent/", "work/tavi/", "work/xpense/"):
            originals = {href for href in links if href.startswith(medium)}
            assert originals and originals <= sources, url
            if section == "cv/":
                assert len(originals) == 4
        if section == "blog/":
            items = d["mainEntity"]["itemListElement"]
            assert [x["position"] for x in items] == list(range(1, 9))
            assert all(x["item"]["isBasedOn"] in originals for x in items)
    else:
        assert not any("medium.com/" in href for href in links | sources), url
        if section in ("cv/", "blog/"):
            assert len({a for a in links if a.startswith(japanese) and "/lessthanno/" in a}) >= 4
        if section in ("", "blog/", "cv/", "work/xpense/"):
            assert any(a.get("href") == qiita and a.get("hreflang") == "ja" for a in page.links), url
        if section == "blog/":
            items = d["mainEntity"]["itemListElement"]
            assert [item["position"] for item in items] == list(range(1, len(items)+1))
            articles = [item["item"] for item in items if item.get("item",{}).get("@type") == "TechArticle" and item["url"].startswith(("https://qiita.com/", "https://zenn.dev/"))]
            assert qiita in {item["url"] for item in articles}
            topics = {
                qiita: "xpense",
                "https://qiita.com/lessthanno/items/9455bd573e0f3582cf44": "xpense",
                "https://zenn.dev/lessthanno/articles/3077a9ebb487f6": "x-agent",
                "https://zenn.dev/lessthanno/articles/031638f0ba8313": "tavi",
            }
            assert set(topics) <= {a["url"] for a in articles}, url
            for item in articles:
                timestamp(item["datePublished"])
                if item["url"] in topics:
                    assert item["about"]["@id"] == project_id(topics[item["url"]]), url
                assert item["inLanguage"] == "ja" and item["author"]["@id"] == PERSON
                assert any(a.get("href") == item["url"] and a.get("hreflang") == "ja" for a in page.links), url
        for project, slug in [("x-agent", "3077a9ebb487f6"), ("tavi", "031638f0ba8313"), ("xpense", "9455bd573e0f3582cf44")]:
            article_url = ("https://qiita.com/lessthanno/items/" if project == "xpense" else "https://zenn.dev/lessthanno/articles/") + slug
            if section in ("", "blog/", f"work/{project}/"):
                assert any(a.get("href") == article_url and a.get("hreflang") == "ja" for a in page.links), url
                assert article_url in d.get("citation", d.get("relatedLink", [])), url
            if section == "blog/":
                matches = [x for x in articles if x["url"] == article_url]
                assert len(matches) == 1 and matches[0]["datePublished"].startswith("2026-12-22")
        crosspost = "https://qiita.com/lessthanno/items/58e7d919e91a4449cb1c"
        if section in ("", "blog/", "work/x-agent/"):
            assert any(a.get("href") == crosspost and a.get("hreflang") == "ja" for a in page.links), url
            assert crosspost in d.get("citation", d.get("relatedLink", [])), url
        if section == "blog/":
            original, = [a for a in articles if a["url"] == "https://zenn.dev/lessthanno/articles/3077a9ebb487f6"]
            assert crosspost in original["sameAs"] and original["datePublished"] == "2026-12-22T13:18:53+09:00"
            assert not any(a["url"] == crosspost for a in articles), url
        crosspost = "https://qiita.com/lessthanno/items/23e9e72ace2afd47e19f"
        if section in ("", "blog/", "work/tavi/"):
            assert any(a.get("href") == crosspost and a.get("hreflang") == "ja" for a in page.links), url
            assert crosspost in d.get("citation", d.get("relatedLink", [])), url
        if section == "blog/":
            original, = [a for a in articles if a["url"] == "https://zenn.dev/lessthanno/articles/031638f0ba8313"]
            assert crosspost in original["sameAs"] and original["datePublished"] == "2026-12-22T13:18:43+09:00"
            assert not any(a["url"] == crosspost for a in articles), url
    assert page.meta["description"] == d["description"], url
    if section in SERVICES:
        assert d["mainEntity"]["@type"] == "Service"
        assert d["mainEntity"]["provider"]["@id"] == PERSON
        assert d["mainEntity"]["description"] in html.split("<body>")[1]
        assert base + "cv/" in destinations and base + "work/tavi/" in destinations
        assert any(x.startswith("mailto:") for x in destinations)
        assert {e["hreflang"]: HOST + e["href"][1:] for e in page.links
                if "hreflang" in e and not e.get("rel") and e["href"].startswith("/")} == {k:v for k,v in expected.items() if k != "x-default"}
    if section in ("", "cv/"):
        assert {base + slug for slug in SERVICES} <= destinations
        assert all(name in d["description"] for name in ("X-Agent", "Tavi"))
    if section in CASES:
        assert d["@type"] == "TechArticle" and d["inLanguage"] in LANGS, url
        assert d["citation"] and set(d["citation"]) <= destinations, url
        assert Path(d["image"][len(HOST):]).is_file(), url
        assert {a["hreflang"]: HOST + a["href"][1:] for a in page.links
                if "hreflang" in a and not a.get("rel") and a["href"].startswith("/")} == {k: v for k,v in expected.items() if k != "x-default"}, url
        assert base + "cv/#roles" in destinations and base + "#results" in destinations
        if section == "work/xpense/":
            assert d["about"]["contributor"]["@id"] == PERSON and "author" not in d["about"], url
            assert XPENSE_COMMIT in d["citation"], url
            assert 'id="retry-lab"' in html and html.count('data-case="') == 3
            assert any("/test/settlement/pay-fetch.test.ts#" in c for c in d["citation"])
            for ext in ("mjs", "css"):
                asset = "work/xpense/retry-lab." + ext
                assert Path(asset).is_file() and f'"/{asset}"' in html
            label = ROLE_LABELS[d["inLanguage"]][-1]
            assert any(a.get("href") == base + "cv/#roles" and label in a["text"]
                       for a in page.links), url
        if section == "work/morning-tab/":
            assert 'id="tests"' in html and 'npm run check' in html
            revision = re.search(r'git checkout --detach ([a-f0-9]{40})', html)[1]
            assert all(any(f"/blob/{revision}/test/{test}.test.mjs#" in link
                           for link in d["citation"]) for test in ("contracts", "protocol"))
        assert any(base + case in destinations for case in CASES if case != section)
    if section in ("", "cv/"):
        assert {base + case for case in CASES} <= destinations, url
        assert {HOST + base[1:] + case for case in CASES} <= {m.get("subjectOf", {}).get("url") if m.get("name") in ("Morning Tab", "Xpense") else m.get("url") for m in d["mentions"]}, url
        for project in d["mentions"]:
            if project.get("codeRepository", "").startswith("https://github.com/lessthanno/"):
                assert project["author"]["@id"] == PERSON
            if project.get("name") == "Xpense":
                assert project["contributor"]["@id"] == PERSON and "author" not in project
        assert "https://cryptorank.io/persons/zihao-xiao" in destinations
        assert d["@type"] == "ProfilePage" and person["@type"] == "Person", url
        assert d["name"].startswith(("Zihao Xiao", "肖子浩")), url
        if section:
            assert {"en": "CV", "zh-CN": "简历", "ja": "職務経歴書"}[d["inLanguage"]] in title, url
            assert 'id="roles"' in html and XPENSE_COMMIT in sources, url
        else:
            assert all(p in title for p in ("X-Agent", "Tavi")), url
            intro = html.split('<div class="desktop">', 1)[1].split('<div class="frame-foot">', 1)[0]
            assert re.findall(r'<h3><a href="([^"]+)">', intro) == [
                base + f"work/{project}/" for project in ("x-agent", "tavi", "xpense")
            ], url
            assert 'class="mobile-work" href="#projects"' in html, url
            assert intro.count('class="description"') == intro.count('class="illustration"') == 3, url
        anchors = [(a["href"], a["text"].strip()) for a in page.links
                   if "role-case" in a.get("class", "").split()]
        expected_roles = zip(("#xerpaai", "#x-agent", "#tavi", "#xpense"), ROLE_LABELS[d["inLanguage"]])
        assert anchors == list(expected_roles), url
        for anchor, _ in anchors:
            assert html.count(f'id="{anchor[1:]}"') == 1, (url, anchor)
        end = "</section>" if section else "</article>"
        evidence = html.split('id="xpense"', 1)[1].split(end, 1)[0]
        assert all(term in evidence for term in ("Xpense", "x402", XPENSE_COMMIT, f'href="{base}work/xpense/"')), url
    if not section:
        refs = {l["href"] for l in page.links if l.get("class") == "code-proof"}
        assert len(refs) == 4 and all(re.search(r"/commit/[0-9a-f]{40}$", r) for r in refs)
        assert refs == {e["hasPart"][0]["url"] for e in d["mentions"] if "hasPart" in e}
        assert "Zihao Xiao (Haozi) · 肖子浩" in html.split("<body")[1]
        # Sources advertised in the profile must also be ordinary readable links.
        public_links = {a["href"] for a in page.links if "href" in a and a.get("text", "").strip()}
        for source in profile_links + d["relatedLink"] + ["https://luma.com/88etf2ms"]:
            if not source.startswith(HOST):
                assert source in public_links, (url, source)
assert len(titles) == len(EXPECTED)
print("PASS two sitemaps, crawlers, localized metadata, identity, role links and code evidence")
if options.live:
    check_live()
