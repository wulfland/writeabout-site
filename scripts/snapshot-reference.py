"""Freeze a reference snapshot of the live WordPress site before migration.

Usage: python3 -I scripts/snapshot-reference.py <import_dir> <out_dir>
  <import_dir>: _import (reads api/posts.json, api/pages.json, api/categories.json, api/tags.json;
                writes raw HTML to <import_dir>/reference_html/)
  <out_dir>:    migration/reference (writes posts.jsonl, pages.jsonl, sitemap_urls.txt) and migration/urls.csv

Idempotent: raw HTML is cached; delete reference_html/ to re-crawl.
"""
import csv, html, json, os, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

IMP, OUT = sys.argv[1], sys.argv[2]
RAW = os.path.join(IMP, "reference_html")
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "site-migration-snapshot/1.0"}
BASE = "https://writeabout.net"


def fetch(url, tries=4):
    for t in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.status, r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return 404, ""
            if t == tries - 1:
                raise
        except Exception:
            if t == tries - 1:
                raise
        time.sleep(2 * (t + 1))


def cached(url):
    name = re.sub(r"[^a-zA-Z0-9]+", "_", url.replace(BASE, "")).strip("_") or "home"
    path = os.path.join(RAW, name + ".html")
    if os.path.exists(path):
        return open(path, encoding="utf-8").read()
    status, body = fetch(url)
    if status == 200:
        open(path, "w", encoding="utf-8").write(body)
    return body


class EntryContent(HTMLParser):
    """Collect the inner HTML of the first div.entry-content, skipping share/related blocks."""
    SKIP = re.compile(r"sharedaddy|jp-relatedposts|jp-post-flair|wpcnt|wordads|post-likes")

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.depth = 0; self.inside = False; self.done = False; self.skip_depth = None
        self.parts = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if self.done:
            return
        if not self.inside:
            if tag == "div" and "entry-content" in (a.get("class") or "").split():
                self.inside = True; self.depth = 1
            return
        if tag == "div":
            self.depth += 1
            if self.skip_depth is None and self.SKIP.search((a.get("class") or "") + " " + (a.get("id") or "")):
                self.skip_depth = self.depth
        if self.skip_depth is None:
            self.parts.append(self.get_starttag_text())

    def handle_endtag(self, tag):
        if not self.inside or self.done:
            return
        if tag == "div":
            if self.skip_depth == self.depth:
                self.skip_depth = None; self.depth -= 1; return
            self.depth -= 1
            if self.depth == 0:
                self.inside = False; self.done = True; return
        if self.skip_depth is None:
            self.parts.append(f"</{tag}>")

    def handle_data(self, d):
        if self.inside and self.skip_depth is None:
            self.parts.append(d)

    def handle_entityref(self, n):
        self.handle_data(f"&{n};")

    def handle_charref(self, n):
        self.handle_data(f"&#{n};")


def extract(page_html):
    p = EntryContent(); p.feed(page_html)
    inner = "".join(p.parts)
    text = html.unescape(re.sub(r"<[^>]+>", " ", inner))
    text = re.sub(r"\s+", " ", text).strip()
    title = re.search(r"<title>(.*?)</title>", page_html, re.S)
    canonical = re.search(r'<link rel="canonical" href="([^"]+)"', page_html)
    return {
        "html_title": html.unescape(title.group(1)).strip() if title else "",
        "canonical": canonical.group(1) if canonical else "",
        "text": text,
        "words": len(text.split()),
        "code_blocks": len(re.findall(r"<pre[\s>]", inner)),
        "images": re.findall(r'<img[^>]+src="([^"]+)"', inner),
        "links": re.findall(r'<a[^>]+href="([^"]+)"', inner),
    }


def https(u):
    return re.sub(r"^http://", "https://", u)


posts = json.load(open(os.path.join(IMP, "api/posts.json")))
pages = json.load(open(os.path.join(IMP, "api/pages.json")))


def snap(item, kind):
    url = https(item["URL"])
    data = extract(cached(url))
    return {"kind": kind, "url": url, "wpId": item["ID"], "guid": item.get("guid"), "date": item["date"],
            "title": html.unescape(item["title"]), "author": item.get("author", {}).get("name"), **data}


with ThreadPoolExecutor(6) as ex:
    post_snaps = list(ex.map(lambda p: snap(p, "post"), posts))
    page_snaps = list(ex.map(lambda p: snap(p, "page"), pages))

for name, rows in (("posts.jsonl", post_snaps), ("pages.jsonl", page_snaps)):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        for r in sorted(rows, key=lambda r: r["url"]):
            f.write(json.dumps(r, ensure_ascii=False) + "\n")

# Sitemap URLs (follow a sitemap index if present)
sm_urls, queue, seen = [], [BASE + "/sitemap.xml"], set()
while queue:
    u = queue.pop()
    if u in seen:
        continue
    seen.add(u)
    _, body = fetch(u)
    locs = re.findall(r"<loc>([^<]+)</loc>", body)
    if "<sitemapindex" in body:
        queue += locs
    else:
        sm_urls += [html.unescape(l) for l in locs]
sm_urls = sorted(set(https(u) for u in sm_urls))
open(os.path.join(OUT, "sitemap_urls.txt"), "w").write("\n".join(sm_urls) + "\n")

# urls.csv: every known old URL and its expected behaviour on the new site
cats = json.load(open(os.path.join(IMP, "api/categories.json")))
tags = json.load(open(os.path.join(IMP, "api/tags.json")))
rows = []
for p in post_snaps:
    rows.append((p["url"], "post", "200", "", ""))
for p in page_snaps:
    if "/sketches/" in p["url"]:
        rows.append((p["url"], "page", "301", BASE + "/", "dropped (D: sketches)"))
    else:
        rows.append((p["url"], "page", "200", "", ""))
for c in cats:
    rows.append((f"{BASE}/category/{c['slug']}/", "category", "200" if c.get("post_count", 0) > 0 else "301",
                 "" if c.get("post_count", 0) > 0 else BASE + "/", f"posts={c.get('post_count', 0)}"))
for t in tags:
    n = t.get("post_count", 0)
    rows.append((f"{BASE}/tag/{t['slug']}/", "tag", "200" if n >= 3 else "301",
                 "" if n >= 3 else "closest category (A6 decides)", f"posts={n} (D5: >=3 keeps a page)"))
years = sorted({p["date"][:4] for p in post_snaps})
months = sorted({p["date"][:7].replace("-", "/") for p in post_snaps})
days = sorted({p["date"][:10].replace("-", "/") for p in post_snaps})
for y in years:
    rows.append((f"{BASE}/{y}/", "archive-year", "200|301", "", ""))
for m in months:
    rows.append((f"{BASE}/{m}/", "archive-month", "200|301", "", ""))
for d in days:
    rows.append((f"{BASE}/{d}/", "archive-day", "301", "month or year archive", ""))
for p in post_snaps:
    rows.append((f"{BASE}/?p={p['wpId']}", "shortlink", "301", p["url"], ""))
for u, note in ((BASE + "/", "home"), (BASE + "/feed/", "rss"), (BASE + "/comments/feed/", "comments feed"),
                (BASE + "/page/2/", "pagination")):
    rows.append((u, "special", "200" if note in ("home", "rss", "pagination") else "301", "" if note != "comments feed" else BASE + "/feed/", note))
known = {r[0] for r in rows}
for u in sm_urls:
    if u not in known:
        rows.append((u, "sitemap-other", "200|301", "", "in old sitemap, type unknown"))
with open(os.path.join(os.path.dirname(OUT.rstrip("/")), "urls.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["url", "type", "expected", "target", "note", "critical"])
    for r in rows:
        w.writerow([*r, ""])

print(json.dumps({"posts": len(post_snaps), "pages": len(page_snaps), "sitemap_urls": len(sm_urls),
                  "urls_csv_rows": len(rows),
                  "posts_without_text": [p["url"] for p in post_snaps if p["words"] < 30],
                  "posts_without_canonical_match": [p["url"] for p in post_snaps if p["canonical"].rstrip("/") != p["url"].rstrip("/")][:10]},
                 indent=1))
