# /// script
# requires-python = ">=3.11"
# dependencies = ["shapely>=2"]
# ///
"""Technology hubs of the world: data/hubs.json from two hand-kept tables.

Run: uv run tools/data/hubs.py <cache folder>    (first run: 13 MB download)

Input   tools/data/hubs.tsv          one hub per line; to change a hub, change its line
        tools/data/hubs-sources.tsv  name, address and licence of each source
Sources GeoNames cities500 (CC BY 4.0) for city positions, https://download.geonames.org/export/dump/
        Wikidata (CC0 1.0) for some positions and years, https://www.wikidata.org/wiki/Wikidata:Licensing
        Epoch AI, "AI data centers" (CC BY 4.0) for the power of AI sites, https://epoch.ai/data/ai-data-centers
        Single facts from the pages of the operators, TOP500, root-servers.org and Wikipedia; no text is copied.
        Natural Earth 1:10m countries (public domain) only checks that a hub is in its country.
Not used here, because their terms forbid copies in bulk: PeeringDB, IXPDB (Euro-IX), Packet Clearing House, TeleGeography.
"""
import csv, json, re, sys, unicodedata, urllib.request
from pathlib import Path
from shapely.geometry import Point, shape
from shapely.strtree import STRtree
from credits import credit

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "data" / "hubs.json"
CHECKED = "2026-12-23"
BORDERS = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson"
COAST = 0.25  # degrees: cities on small islands and coasts can lie just outside a 1:10m outline
PART_OF = {"GF": "FR", "RE": "FR", "MQ": "FR", "SJ": "NO"}  # Natural Earth draws these inside another country
KINDS = [
    ("ix", "Internet exchange", "A place where networks pass traffic to each other directly."),
    ("landing", "Cable landing", "A beach or port where submarine cables come ashore."),
    ("dc", "Data center hub", "A carrier hotel or a large group of data centers."),
    ("cloud", "Cloud region", "A city where large cloud companies run public regions."),
    ("root", "DNS root", "An operator of the internet's root name servers, or a city where many of them answer."),
    ("fab", "Chip industry", "A chip factory, a maker of chip machines or a chip research center."),
    ("super", "Supercomputer", "One of the fastest listed computers."),
    ("ai", "AI data center", "A very large site for training or running AI."),
    ("teleport", "Ground station", "A place that talks to satellites and spacecraft."),
    ("launch", "Launch site", "A place where rockets start."),
    ("time", "Time and navigation", "A laboratory, control center or transmitter for exact time or satellite navigation."),
    ("lab", "Network and research", "A laboratory, network or office that shaped the internet and computing."),
    ("cluster", "Technology cluster", "A city or district with many technology companies."),
    ("supply", "Supply and trade", "A market, port, mine or factory that the technology world depends on."),
]
ATTRIBUTION = [credit(a) for a in (
    {"what": "City positions, rounded", "text": "GeoNames", "licence": "CC BY 4.0", "url": "https://www.geonames.org/"},
    {"what": "Power of AI sites, rounded", "text": "Epoch AI, AI data centers", "licence": "CC BY 4.0", "url": "https://epoch.ai/data/ai-data-centers"},
    {"what": "Some positions and years", "text": "Wikidata", "licence": "CC0 1.0", "url": "https://www.wikidata.org/wiki/Wikidata:Licensing"},
)]


def table(name):
    with open(HERE / name, encoding="utf-8") as f:
        return list(csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE))


def slug(text):
    text = unicodedata.normalize("NFKD", text.replace("ø", "o").replace("Þ", "Th").replace("ð", "d").replace("ı", "i"))
    return re.sub(r"[^a-z0-9]+", "-", text.encode("ascii", "ignore").decode().lower()).strip("-")


def borders(cache):
    file = cache / "ne_10m_admin_0_countries.geojson"
    if not file.exists():
        cache.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(BORDERS, file)
    parts = []
    for f in json.loads(file.read_text(encoding="utf-8"))["features"]:
        p = f["properties"]
        code = p["ISO_A2_EH"] if p["ISO_A2_EH"] != "-99" else p["ISO_A2"]
        code = "TW" if code == "CN-TW" else code
        g = shape(f["geometry"])
        parts += [(code, part) for part in getattr(g, "geoms", [g])]
    return [c for c, _ in parts], [g for _, g in parts]


def main(cache):
    sources = table("hubs-sources.tsv")
    index = {s["key"] or s["url"]: i for i, s in enumerate(sources)}
    codes, shapes = borders(cache)
    tree = STRtree(shapes)
    kinds, hubs, bad, ids = {k[0] for k in KINDS}, [], [], set()
    for r in table("hubs.tsv"):
        lat, lon, tier = float(r["lat"]), float(r["lon"]), int(r["tier"])
        base = re.sub(r" (cable landing|cloud regions?|root servers)$", "", r["name"])
        h = {"id": f"{r['kind']}-{slug(base)}", "name": r["name"], "kind": r["kind"], "city": r["city"], "country": r["country"],
             "lat": lat, "lon": lon, "tier": tier, "since": int(r["since"]) if r["since"] else None,
             "n": float(r["n"]) if "." in r["n"] else int(r["n"]) if r["n"] else None, "unit": r["unit"] or None,
             "note": r["note"], "src": index[r["src"]]}
        if r["wd"]:
            h["wd"] = r["wd"]
        near = tree.query(Point(lon, lat), "dwithin", COAST)
        if PART_OF.get(h["country"], h["country"]) not in {codes[i] for i in near}:
            bad.append(f"{h['id']}: {lat}, {lon} is not in {h['country']}")
        if h["id"] in ids:
            bad.append(f"{h['id']}: twice")
        if h["kind"] not in kinds or tier not in (1, 2, 3) or (h["n"] is None) != (h["unit"] is None):
            bad.append(f"{h['id']}: wrong kind, tier or unit")
        if h["since"] and not 1600 < h["since"] <= int(CHECKED[:4]) or not h["note"].endswith("."):
            bad.append(f"{h['id']}: wrong year or note")
        ids.add(h["id"])
        hubs.append(h)
    if bad:
        sys.exit("\n".join(bad))
    used = {h["src"] for h in hubs}
    data = {"kinds": [dict(zip(("id", "name", "note"), k)) for k in KINDS], "hubs": hubs,
            "sources": [credit({"name": s["name"], "url": s["url"], "licence": s["licence"], "retrieved": CHECKED}) for s in sources],
            "attribution": ATTRIBUTION}
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(hubs)} hubs, {len(sources)} sources ({len(used)} with hubs), {OUT.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
