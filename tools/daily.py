#!/usr/bin/env python3
"""Keeps the site fresh. A robot runs this every day (.github/workflows/daily.yml).

  python tools/daily.py                  # everything, for the last 10 days
  python tools/daily.py --days 30        # look further back
  python tools/daily.py --only papers    # papers, datasets, code, contests, classics

Reads data/topics.json and writes data/live/*.json and feeds/*.xml.
Sources: arXiv, Crossref, Europe PMC (papers), Zenodo, Hugging Face (datasets), GitHub (programs), ML Contests (contests).
Uses only the Python standard library. To follow another topic, add a line to data/topics.json.
"""
import argparse, collections, concurrent.futures, datetime, difflib, html, json, os, re, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIVE, FEEDS, SITE = ROOT / "data/live", ROOT / "feeds", "https://21zubair.github.io/signalprocessing/"
AGENT = "signal-encyclopedia (https://github.com/21zubair/signalprocessing)"
KEEP_DAYS, PER_TOPIC = 75, 24
TODAY = datetime.datetime.now(datetime.timezone.utc).date()
SUNDAY = TODAY.weekday() == 6
TOPICS = json.loads((ROOT / "data/topics.json").read_text("utf-8"))
NOT = re.compile(r"^(retract|corrigend|errat|correction|editorial|withdrawn|expression of concern|comment on|reply to|author index|table of contents|front matter|issue information)|retracted", re.I)
BODY = {"Human body", "Body and brain"}
COMPUTE = {"Learning", "Learning machines", "Numbers and codes"}   # at arXiv only in computer science, statistics and signal processing
SIGNAL = re.compile(r"signal|audio|speech|sound|music|acoust|eeg|ecg|emg|medical|cardi|neuro|brain|time.?series|sensor|radar|lidar|video|imag|segment|remote.sens|satellite|climate|weather|physics|quantum|energy|fault|anomal|forecast|robot|seism|wireless", re.I)


def get(url, tries=2, wait=8, **head):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT, **head}), timeout=30) as r:
                return r.read()
        except Exception:
            if i == tries - 1:
                raise
            time.sleep(wait * (i + 1))


def ask(what, topics, job, pause, limit=600):
    """One source, one question after another, with a pause that the source asks for. Gives [(topic, answers)]. Stops after the time limit or six failures."""
    out, bad, t0 = [], 0, time.time()
    for topic in topics:
        if bad >= 6 or time.time() - t0 > limit:
            print(f"{what}: stopped after {len(out)} of {len(topics)} topics"); break
        try:
            out.append((topic, list(job(topic))))
        except Exception as e:
            bad += 1; print("No answer:", what, topic["id"], str(e)[:120])
        time.sleep(pause)
    print(f"{what}: {len(out)} topics in {time.time() - t0:.0f} s", flush=True)
    return out


def side_by_side(*jobs):
    """Different sources do not have to wait for each other."""
    with concurrent.futures.ThreadPoolExecutor(len(jobs)) as pool:
        return [f.result() for f in [pool.submit(ask, *j) for j in jobs]]


# every day another topic comes first, so that a slow day does not always hit the same ones
TURN = TOPICS[TODAY.toordinal() * 31 % len(TOPICS):] + TOPICS[:TODAY.toordinal() * 31 % len(TOPICS)]


def clean(s):
    s = re.sub(r"<[^>]{0,200}>", "", html.unescape(s or ""))
    return " ".join(re.sub(r"[\x00-\x1f]", " ", s).split()).strip()


def safe(url):
    return url if re.match(r"https://[\w.-]+/", url or "") else None


def load(name, empty):
    p = LIVE / name
    try:
        return json.loads(p.read_text("utf-8"))
    except Exception:
        return empty


def save(name, doc):
    LIVE.mkdir(parents=True, exist_ok=True)
    (LIVE / name).write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + "\n", "utf-8")


stem = lambda w: re.sub(r"(ies|es|s|ing|al|ic|ed|y)$", "", w)
words = lambda t: {stem(w) for w in re.findall(r"[a-z0-9]{2,}", t.lower())}
key = lambda t: re.sub(r"\W", "", t.lower())


def fits(title, topic):
    """A title belongs to a topic when it holds all words of one of its phrases."""
    w = words(title)
    return any(words(p) <= w for p in topic["find"])


def names(L):
    L = [x for x in L if x]
    return ", ".join(L[:3]) + (" et al." if len(L) > 3 else "")


# ---------- papers
def arxiv(topic, since):
    a = "{http://www.w3.org/2005/Atom}"
    ask = " OR ".join(f'ti:"{p}"' for p in topic["find"]) + " OR " + " OR ".join(f'abs:"{p}"' for p in topic["find"][:3])
    if topic["area"] in COMPUTE:
        ask = f"({ask}) AND (cat:cs.* OR cat:stat.* OR cat:eess.*)"
    q = urllib.parse.urlencode({"search_query": ask, "sortBy": "submittedDate", "sortOrder": "descending", "max_results": 20})
    for e in ET.fromstring(get("https://export.arxiv.org/api/query?" + q)).iter(a + "entry"):
        m = re.search(r"abs/([^v]+)", e.findtext(a + "id") or "")
        date = (e.findtext(a + "published") or "")[:10]
        if m and date >= since:
            yield dict(t=clean(e.findtext(a + "title")), a=names([clean(n.text) for n in e.iter(a + "name")]), v="arXiv", u="https://arxiv.org/abs/" + m[1], d=date, p=1)


def crossref(topic, since):
    q = urllib.parse.urlencode({"query.title": " ".join(topic["find"][:3]), "filter": f"from-created-date:{since},type:journal-article", "rows": 60, "select": "DOI,title,author,container-title,created"})
    for m in json.loads(get("https://api.crossref.org/works?" + q))["message"]["items"]:
        t, v = clean((m.get("title") or [""])[0]), clean((m.get("container-title") or [""])[0])
        if t and v and fits(t, topic):
            y, mo, d = (m["created"]["date-parts"][0] + [1, 1])[:3]
            yield dict(t=t, a=names([clean(f"{x.get('given', '')} {x.get('family', '')}") for x in m.get("author", [])]), v=v, u="https://doi.org/" + urllib.parse.quote(m["DOI"], safe="/:;()._-"), d=f"{y}-{mo:02}-{d:02}")


def europepmc(topic, since):
    q = urllib.parse.urlencode({"query": "(" + " OR ".join(f'TITLE:"{p}"' for p in topic["find"]) + f") AND FIRST_PDATE:[{since} TO {TODAY}] AND SRC:MED", "format": "json", "resultType": "lite", "pageSize": 25})
    for m in json.loads(get("https://www.ebi.ac.uk/europepmc/webservices/rest/search?" + q))["resultList"]["result"]:
        if m.get("doi") and m.get("journalTitle"):
            yield dict(t=clean(m["title"]).rstrip("."), a=names((m.get("authorString") or "").rstrip(".").split(", ")), v=clean(m["journalTitle"]), u="https://doi.org/" + urllib.parse.quote(m["doi"], safe="/:;()._-"), d=m.get("firstPublicationDate", str(TODAY)))


def papers(days):
    since, doc = str(TODAY - datetime.timedelta(days)), load("papers.json", {"papers": []})
    have, fresh = {key(p["t"]): p for p in doc["papers"]}, 0
    body, many = [t for t in TURN if t["area"] in BODY], collections.Counter(k for p in doc["papers"] for k in p["k"])
    back = lambda t: since if many[t["id"]] >= 8 else min(since, str(TODAY - datetime.timedelta(KEEP_DAYS - 5)))   # rare topics: look further back
    found = sum(side_by_side(("arXiv", TURN, lambda t: arxiv(t, back(t)), 3.1), ("Crossref", TURN, lambda t: crossref(t, back(t)), 1), ("Europe PMC", body, lambda t: europepmc(t, back(t)), 0.5)), [])
    if not found:
        sys.exit("No source answered. Nothing was changed.")
    for topic, L in found:
        for p in L:
            k = key(p["t"])
            if len(p["t"]) < 12 or len(p["t"]) > 320 or NOT.search(p["t"]) or not safe(p["u"]) or p["d"] > str(TODAY + datetime.timedelta(2)):
                continue
            old = have.get(k)
            if old:
                if topic["id"] not in old["k"]:
                    old["k"].append(topic["id"])
                if old.get("p") and not p.get("p"):   # now in a journal
                    old.update(v=p["v"], u=p["u"]); old.pop("p")
            else:
                have[k] = dict(p, k=[topic["id"]], n=str(TODAY)); fresh += 1
    limit, count, keep, series = str(TODAY - datetime.timedelta(KEEP_DAYS)), collections.Counter(), [], collections.Counter()
    for p in sorted(have.values(), key=lambda p: (p["d"], p["t"]), reverse=True):
        if p["d"] < limit or all(count[k] >= PER_TOPIC for k in p["k"]):
            continue
        same = (p["v"], " ".join(p["t"].lower().split()[:3])); series[same] += 1
        if p["v"] != "arXiv" and series[same] > 2:   # the same title again and again with another country: a paper mill
            continue
        count.update(p["k"]); keep.append(p)
    doc = {"updated": str(TODAY), "papers": keep}
    save("papers.json", doc)
    trends(keep)
    print(f"Papers: {fresh} new, {len(keep)} listed. Topics without a paper: {[t['id'] for t in TOPICS if not count[t['id']]]}")


STOP = set("the and for with from via using based towards toward into between under over without within study analysis approach method methods model models novel new learning data deep neural network networks system systems review survey through their its are can use effect effects case high low multi non self time series large language framework improved enhanced application applications performance evaluation design development research signal signals detection prediction estimation driven aware guided efficient robust real world among during after before against across not does how what when why more less than two one three first".split())


def trends(L):
    """Pairs of words that are more frequent in the last 15 days than before."""
    cut = str(TODAY - datetime.timedelta(15)); new, old = collections.Counter(), collections.Counter()
    for p in L:
        w = [x for x in re.findall(r"[A-Za-z][A-Za-z0-9-]+", p["t"])]
        for a, b in {(a.lower(), b.lower()) for a, b in zip(w, w[1:])}:
            if len(a) > 2 and len(b) > 2 and a not in STOP | {"learning"} and b not in STOP - {"learning", "model", "models", "network", "networks"}:
                (new if p["d"] >= cut else old)[a + " " + b] += 1
    N, O = sum(p["d"] >= cut for p in L) or 1, sum(p["d"] < cut for p in L) or 1
    rise = sorted(((n / N) / ((old[t] + 1.5) / O) * n ** 0.5, t, n) for t, n in new.items() if n >= 4)[::-1]
    save("trends.json", {"updated": str(TODAY), "words": [{"w": t, "n": n} for _, t, n in rise[:24]]})


# ---------- datasets, programs, contests
def datasets(days):
    since, doc = str(TODAY - datetime.timedelta(max(days, 40))), load("datasets.json", {"items": []})
    have = {d["u"]: d for d in doc["items"]}
    def zenodo(topic):
        q = urllib.parse.urlencode({"q": "title:(" + " OR ".join(f'"{p}"' for p in topic["find"]) + f") AND created:[{since} TO *]", "type": "dataset", "sort": "mostrecent", "size": 10})
        for h in json.loads(get("https://zenodo.org/api/records?" + q))["hits"]["hits"]:
            m, mb = h["metadata"], sum(f.get("size", 0) for f in h.get("files") or []) / 1e6; t = clean(m["title"])
            if h.get("doi") and not NOT.search(t) and not re.search(r"^(data|code|supplement\w*|figures?) (for|of|from)|reproduc|replication", t, re.I):
                yield dict(t=t[:220], a=names([clean(c.get("name")) for c in m.get("creators", [])]), v="Zenodo", u="https://doi.org/" + h["doi"], d=h["created"][:10], mb=round(mb, 1), l=clean((m.get("license") or {}).get("id") or "").upper())
    def hub(topic):
        for h in json.loads(get("https://huggingface.co/api/datasets?" + urllib.parse.urlencode({"search": topic["find"][0], "sort": "createdAt", "direction": -1, "limit": 6, "full": "true"}))):
            if h.get("createdAt", "")[:10] >= since and (h.get("downloads") or 0) >= 20 and not h.get("private") and not h.get("disabled"):
                yield dict(t=clean(h["id"].split("/")[-1].replace("_", " ").replace("-", " "))[:160], a=clean(h["id"].split("/")[0]), v="Hugging Face", u="https://huggingface.co/datasets/" + urllib.parse.quote(h["id"]), d=h["createdAt"][:10], mb=0, l="")
    T = [t for t in TURN if t["area"] != "Learning"]
    for topic, L in sum(side_by_side(("Zenodo", T, zenodo, 2.2), ("Hugging Face", T, hub, 1)), []):
        for d in L:
            d = have.setdefault(d["u"], dict(d, k=[]))
            if safe(d["u"]) and topic["id"] not in d["k"]:
                d["k"].append(topic["id"])
    limit = str(TODAY - datetime.timedelta(400)); L = sorted((d for d in have.values() if d["d"] >= limit), key=lambda d: d["d"], reverse=True)[:700]
    save("datasets.json", {"updated": str(TODAY), "items": L}); print("Datasets:", len(L))


def code():
    head = {"Accept": "application/vnd.github+json", **({"Authorization": "Bearer " + os.environ["GH_TOKEN"]} if os.environ.get("GH_TOKEN") else {})}
    since, out = str(TODAY - datetime.timedelta(60)), {}
    def hub(topic):
        q = urllib.parse.urlencode({"q": f'"{topic["find"][0]}" in:name,description,topics stars:>25 pushed:>{since}', "sort": "stars", "per_page": 6})
        return json.loads(get("https://api.github.com/search/repositories?" + q, 2, 30, **head))["items"]
    for topic, L in ask("GitHub", TURN, hub, 2.3):
        for r in L:
            out.setdefault(r["html_url"], dict(t=r["full_name"], x=clean(r.get("description"))[:240], s=r["stargazers_count"], g=r.get("language") or "", u=r["html_url"], d=r["pushed_at"][:10], k=[]))["k"].append(topic["id"])
    if len(out) > 30:
        save("code.json", {"updated": str(TODAY), "items": sorted(out.values(), key=lambda d: -d["s"])}); print("Programs:", len(out))


MON = {m: i + 1 for i, m in enumerate("jan feb mar apr may jun jul aug sep oct nov dec".split())}


def contests():
    def day(s):
        m = re.match(r"(\d{1,2}) (\w{3})\w* (\d{4})", s or "")
        return f"{m[3]}-{MON[m[2].lower()]:02}-{int(m[1]):02}" if m and m[2].lower() in MON else None
    L = json.loads(get("https://raw.githubusercontent.com/mlcontests/mlcontests.github.io/master/competitions.json")); L = L.get("data", L) if isinstance(L, dict) else L; out = []
    for c in L:
        end, u = day(c.get("deadline")), safe((c.get("url") or "").split("?ref=")[0])
        if end and u and end >= str(TODAY) and SIGNAL.search(" ".join([c["name"], *(c.get("tags") or [])])):
            out.append(dict(t=clean(c["name"]), by=clean(c.get("sponsor") or c.get("platform") or ""), at=clean(c.get("platform") or ""), u=u, end=end, prize=clean(c.get("prize") or ""), tags=[clean(x) for x in c.get("tags") or []][:5]))
    save("contests.json", {"updated": str(TODAY), "items": sorted(out, key=lambda c: c["end"])}); print("Contests:", len(out))


# ---------- classics: the DOI of every paper in our histories, and the most cited papers of each topic
def match(title, year, person=""):
    q = urllib.parse.urlencode({"query.bibliographic": f"{title} {person}", "rows": 6, "select": "DOI,title,author,issued,container-title,is-referenced-by-count"})
    best = None
    for m in json.loads(get("https://api.crossref.org/works?" + q))["message"]["items"]:
        t = clean((m.get("title") or [""])[0]); s = difflib.SequenceMatcher(None, key(t), key(title)).ratio(); y = ((m.get("issued") or {}).get("date-parts") or [[0]])[0][0] or 0
        if s > 0.9 and abs(y - year) <= 2 and (not best or m.get("is-referenced-by-count", 0) > best["c"]):
            best = dict(u="https://doi.org/" + urllib.parse.quote(m["DOI"], safe="/:;()._-"), c=m.get("is-referenced-by-count", 0), v=clean((m.get("container-title") or [""])[0]), y=y, t=t)
    return best


def classics():
    doc = load("classics.json", {"links": {}, "top": {}})
    H = [dict(h, id=h["t"][:40]) for L in json.loads((ROOT / "data/history.json").read_text("utf-8")).values() for h in L if h.get("t") and (h["t"] not in doc["links"] or SUNDAY and not doc["links"][h["t"]])]
    H = list({h["t"]: h for h in H}.values())
    def top(topic):
        best = {}
        for p, by in [(p, by) for p in topic["find"][:3] for by in ("is-referenced-by-count", "relevance")]:
            q = urllib.parse.urlencode({"query.title": p, "filter": "type:journal-article", "sort": by, "order": "desc", "rows": 120, "select": "DOI,title,author,issued,container-title,is-referenced-by-count"})
            for m in json.loads(get("https://api.crossref.org/works?" + q))["message"]["items"]:
                t = clean((m.get("title") or [""])[0])
                if t and words(p) <= words(t) and not NOT.search(t):
                    best[m["DOI"]] = dict(t=t[:260], a=names([clean(f"{x.get('given', '')} {x.get('family', '')}") for x in m.get("author", [])]), y=((m.get("issued") or {}).get("date-parts") or [[0]])[0][0] or 0, v=clean((m.get("container-title") or [""])[0]), u="https://doi.org/" + urllib.parse.quote(m["DOI"], safe="/:;()._-"), c=m.get("is-referenced-by-count", 0))
            time.sleep(0.7)
        return sorted(best.values(), key=lambda m: -m["c"])[:8]
    links, best = side_by_side(("Crossref, history", H, lambda h: [match(h["t"], h["y"], h.get("by", ""))], 1, 900), ("Crossref, most cited", [t for t in TURN if SUNDAY or not doc["top"].get(t["id"])], top, 1, 900))
    for h, L in links:
        doc["links"][h["t"]] = L[0]
    for topic, L in best:
        if L:
            doc["top"][topic["id"]] = L
    doc["updated"] = str(TODAY); save("classics.json", doc)
    print("Classics:", sum(len(v) for v in doc["top"].values()), "most cited,", sum(bool(v) for v in doc["links"].values()), "of", len(doc["links"]), "history papers found. Not found:", [t for t, v in doc["links"].items() if not v])


def links():
    """Do the addresses in our own lists still answer? Prints those that do not."""
    L = [(d["name"], d["url"]) for d in json.loads((ROOT / "data/datasets.json").read_text("utf-8"))]; c = json.loads((ROOT / "data/competitions.json").read_text("utf-8")); L += [(x["n"], x["u"]) for x in c["items"] + c["places"]]
    def one(x):
        try:
            get(x[1], 2, 3, Accept="text/html"); return None
        except Exception as e:
            return f"{x[0]}: {x[1]} ({str(e)[:60]})"
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        bad = [b for b in pool.map(one, L) if b]
    print(f"Links: {len(L) - len(bad)} of {len(L)} answer. Without an answer (some sites only refuse robots):", *bad, sep="\n  ")


def feeds():
    """News feeds that any feed reader can follow."""
    FEEDS.mkdir(exist_ok=True); L = load("papers.json", {"papers": []})["papers"]; E = html.escape
    areas = list(dict.fromkeys(t["area"] for t in TOPICS)); where = {t["id"]: t["area"] for t in TOPICS}
    for name, area in [("all", None)] + [(re.sub(r"\W+", "-", a.lower()).strip("-"), a) for a in areas]:
        S = [p for p in L if not area or any(where.get(k) == area for k in p["k"])][:60 if area else 100]
        items = "".join(f"<item><title>{E(p['t'])}</title><link>{E(p['u'])}</link><guid>{E(p['u'])}</guid><pubDate>{datetime.date.fromisoformat(p['d']).strftime('%a, %d %b %Y')} 00:00:00 GMT</pubDate><description>{E(p['a'])}. {E(p['v'])}</description></item>" for p in S)
        (FEEDS / f"{name}.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Signal Encyclopedia: {E(area or "new papers")}</title><link>{SITE}#news</link><description>New papers, found every day by a robot</description>{items}</channel></rss>\n', "utf-8")


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("--days", type=int, default=10); a.add_argument("--only", default=""); o = a.parse_args()
    jobs = {"papers": lambda: papers(o.days), "datasets": lambda: datasets(o.days), "code": code, "contests": contests, "classics": classics, "links": links}
    for n, job in jobs.items():
        if o.only and n not in o.only.split(",") or not o.only and n in ("code", "links") and not SUNDAY and (n == "links" or (LIVE / f"{n}.json").exists()):
            continue                # programs change slowly: on Sundays; classics fill their gaps every day
        try:
            job()
        except Exception as e:      # one part must not stop the others
            print("FAILED:", n, type(e).__name__, e)
    feeds()
