#!/usr/bin/env python3
"""Write data/companies/history.json: ten years of revenue, research and capital spending for each company, from its annual reports.

The numbers come from the "company facts" of the US SEC (public domain), which repeat the tagged tables of the reports.
usage: python3 -I tools/data/history.py CACHE_FOLDER     (one file for each company, 1 to 8 MB; a file that exists is not loaded again)
"""
import concurrent.futures as pool, datetime as dt, json, pathlib, sys, urllib.request

HERE = pathlib.Path(__file__).resolve().parents[2] / "data" / "companies"
CIK = dict(apple=320193, alphabet=1652044, microsoft=789019, nvidia=1045810, amazon=1018724, spacex=1181412, broadcom=1730168, meta=1326801, tesla=1318605, walmart=104169, micron=723125, amd=2488, cisco=858877, asml=937966, palantir=1321655, costco=909832, paloalto=1327567, oracle=1341439, intel=50863, arista=1596532, netflix=1065280, ibm=51143, ti=97476, crowdstrike=1535527, amgen=318154, applied=6951, linde=1707925, shopify=1594805, dell=1571996, lam=707549, gilead=882095, arm=1973239, pepsico=77476, amphenol=820313, tmobile=1283699, kla=319201, qualcomm=804328, adi=6281, applovin=1751008, intuitive=1035267, fortinet=1262039, marvell=1835632, seagate=1137789, wdc=106040, vertex=875320, accenture=1467373, pdd=1737806, adp=8670, salesforce=1108524)
TAGS = {
    "revenue": ["Revenues", "RevenueFromContractWithCustomerExcludingAssessedTax", "RevenueFromContractWithCustomerIncludingAssessedTax", "SalesRevenueNet", "SalesRevenueGoodsNet", "Revenue"],
    "research-development": ["ResearchAndDevelopmentExpense", "ResearchAndDevelopmentExpenseExcludingAcquiredInProcessCost", "ResearchAndDevelopmentExpenseSoftwareExcludingAcquiredInProcessCost"],
    "capex": ["PaymentsToAcquirePropertyPlantAndEquipment", "PaymentsToAcquireProductiveAssets", "PaymentsForCapitalImprovements"],
}
YEARS = 10


def load(cache, cid):
    f = cache / f"{cid}.json"
    if not f.exists():
        q = urllib.request.Request(f"https://data.sec.gov/api/xbrl/companyfacts/CIK{CIK[cid]:010d}.json", headers={"User-Agent": "research-client/1.0"})
        try:
            f.write_bytes(urllib.request.urlopen(q, timeout=60).read())
        except OSError as e:
            print(cid, e, file=sys.stderr)
            return None
    return json.loads(f.read_bytes())


def annual(facts, tags):
    """{currency: {fiscal year: value}}: whole years only, each as the newest report gives it. The year is the one in which it ends; a year that ends in the first week of January belongs to the year before."""
    out = {}
    for space in ("us-gaap", "ifrs-full"):
        for tag in tags:
            for cur, rows in facts.get("facts", {}).get(space, {}).get(tag, {}).get("units", {}).items():
                last, first = {}, {}
                for r in rows:
                    if "start" not in r or not r["form"].startswith(("10-K", "20-F", "40-F")):
                        continue
                    a, b = dt.date.fromisoformat(r["start"]), dt.date.fromisoformat(r["end"])
                    if 350 <= (b - a).days <= 380:
                        y = (b - dt.timedelta(7)).year
                        if y not in first or r["filed"] < first[y][0]:
                            first[y] = (r["filed"], r["val"])
                        if y not in last or r["filed"] >= last[y][0]:
                            last[y] = (r["filed"], r["val"], r["end"])
                moved = {y: abs(last[y][1] / first[y][1] - 1) > .05 if first[y][1] else False for y in last}  # a later report changed the year, for example after a part was sold
                for y, (_, v, end) in last.items():  # a total is never smaller than one of its parts
                    if v > out.setdefault(cur, {}).get(y, (0, 0))[0]:
                        out[cur][y] = (v, end, moved[y])
    return out


def main():
    cache = pathlib.Path(sys.argv[1]); cache.mkdir(parents=True, exist_ok=True)
    with pool.ThreadPoolExecutor(4) as p:
        files = dict(zip(CIK, p.map(lambda c: load(cache, c), CIK)))
    now = {m["id"]: m["values"] for m in json.loads((HERE / "measures.json").read_text())["measures"]}
    out = {}
    for cid, facts in files.items():
        if not facts:
            continue
        got = {k: annual(facts, t) for k, t in TAGS.items()}
        if not got["revenue"]:
            print(cid, facts.get("entityName"), "no revenue"); continue
        cur = max(got["revenue"], key=lambda c: (max(got["revenue"][c]), len(got["revenue"][c])))
        rev = got["revenue"][cur]; end = max(rev); years = [y for y in range(end - YEARS + 1, end + 1) if y in rev]
        line = {k: [got[k].get(cur, {}).get(y, (None,))[0] for y in years] for k in TAGS}
        out[cid] = {"cik": CIK[cid], "unit": cur, "end": rev[end][1], "breaks": [y for y in years if y - 1 in rev and rev[y][2] and not rev[y - 1][2]], "years": years, "values": {k: v for k, v in line.items() if sum(x is not None for x in v) > 1}}
        for k in TAGS:
            v, w = line[k][-1], (now[k].get(cid) or {}).get("value")
            if v is None or w is None or abs(v / w - 1) > .01:
                print(f"{cid:12} {facts['entityName'][:28]:28} {cur} {end} {k}: here {v}, on the page {w} {(now[k].get(cid) or {}).get('period')}")
        gaps = [(k, [y for y, x in zip(years, line[k]) if x is None]) for k in TAGS if None in line[k]]
        if gaps or len(years) < YEARS:
            print(f"{cid:12} years {years[0]}-{years[-1]} ({len(years)}) gaps {gaps}")
    (HERE / "history.json").write_text(json.dumps({"source": "SEC EDGAR company facts", "companies": out}, separators=(",", ":")) + "\n")
    print(len(out), "companies")


main()
