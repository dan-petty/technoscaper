#!/usr/bin/env python3
"""Write data/heat/mine-*.json: the share of each country in the world output of a raw material, from tools/data/mines.tsv.

usage: python3 -I tools/data/mines.py     (it also prints the entries for data/heat/index.json and src/core/heat.js)
"""
import json, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parents[1] / "data" / "heat"
YEARS = [2004, 2014, 2024]
LIMITS = [1, 3, 8, 15, 30, 50]
READ = "2026-12-28"
# id: name on the map, what is counted, facts of the tables: (text, countries, issue of the source)
MAPS = {
    "copper": ("Copper: mines", "The copper in the ore from the mines of a country", [
        ("Chile digs out the most copper, but its share fell from 37% in 2004 to 24% in 2024.", ["CHL"], 2026),
        ("DR Congo had no row of its own in the table for 2004. In 2024 it was second, with 13%.", ["COD"], 2026)]),
    "tin": ("Tin: mines", "The tin in the ore from the mines of a country", [
        ("Tin has not been mined in the United States since 1993.", ["USA"], 2026),
        ("Myanmar had no row of its own for 2004 and was third for 2014, with 8.7%.", ["MMR"], 2016)]),
    "lead": ("Lead: mines", "The lead in the ore from the mines of a country", [
        ("China had 30% of the mined lead in 2004 and 42% in 2024. The share of Australia fell from 22% to 10%.", ["CHN", "AUS"], 2026)]),
    "gold": ("Gold: mines", "The gold in the ore from the mines of a country", [
        ("South Africa was first in 2004, with 14%. In 2024 it had 2.7%.", ["ZAF"], 2026),
        ("Gold comes from many places: in 2024 no country had more than 12%.", ["CHN"], 2026)]),
    "silver": ("Silver: mines", "The silver in the ore from the mines of a country", [
        ("Mexico passed Peru: from 14% in 2004 to 23% in 2024.", ["MEX", "PER"], 2026),
        ("Much silver is a byproduct. In the United States 4 silver mines and 31 other metal mines supplied it in 2025.", ["USA"], 2026)]),
    "nickel": ("Nickel: mines", "The nickel in the ore from the mines of a country", [
        ("Indonesia went from 9.5% in 2004 to 62% in 2024. This is the largest change of all these maps for one country.", ["IDN"], 2026)]),
    "tungsten": ("Tungsten: mines", "The tungsten in the ore from the mines of a country", [
        ("China had 91% in 2004 and still 82% in 2024.", ["CHN"], 2026),
        ("Tungsten has not been mined commercially in the United States since 2015.", ["USA"], 2026)]),
    "palladium": ("Palladium: mines", "The palladium from the mines of a country", [
        ("Two countries, Russia and South Africa, supplied 79% of the palladium of 2024.", ["RUS", "ZAF"], 2026)]),
    "lithium": ("Lithium: mines and brines", "The lithium from the mines and the salt brines of a country", [
        ("The world output outside the United States grew from 20,300 tons in 2004 to 222,000 tons in 2024.", [], 2026),
        ("The United States has no value: the figure is withheld, because it would show the data of single companies. The world total is without it too.", ["USA"], 2026)]),
    "cobalt": ("Cobalt: mines", "The cobalt in the ore from the mines of a country", [
        ("DR Congo went from 31% in 2004 to 75% in 2024. In February 2025 it stopped all exports for a time, because the price was low.", ["COD"], 2026)]),
    "graphite": ("Graphite: natural", "The natural graphite from the mines of a country", [
        ("These numbers are for natural graphite only. Graphite is also made in factories.", [], 2026),
        ("In the first 8 months of 2025, 55% of the graphite for battery anodes that the United States imported came from China.", ["CHN"], 2026)]),
    "tantalum": ("Tantalum: mines", "The tantalum in the ore from the mines of a country", [
        ("The first place changed twice: Australia in 2004 (48%), Rwanda in 2014 (50%), DR Congo in 2024 (51%).", ["AUS", "RWA", "COD"], 2026)]),
    "rare-earths": ("Rare earths: mines", "The rare earths, counted as oxides, from the mines of a country", [
        ("China had 93% in 2004 and 71% in 2024, but it dug out almost three times as much.", ["CHN"], 2026)]),
    "silicon": ("Silicon: metal and ferrosilicon", "The silicon in the ferrosilicon and the silicon metal that a country makes", [
        ("Most ferrosilicon goes to foundries and steelworks. Only silicon metal that is cleaned much more becomes a chip or a solar cell.", [], 2026),
        ("The raw material is quartzite, and most countries that make silicon have enough of it. The map shows where the furnaces are.", [], 2026),
        ("The United States has no value for 2024: the figure is withheld, and the world total is without it.", ["USA"], 2026)]),
    "indium": ("Indium: refineries", "The indium from the refineries of a country", [
        ("China had 49% in 2004 and 70% in 2024. In February 2025 it put new export rules on indium.", ["CHN"], 2026)]),
    "gallium": ("Gallium: raw metal", "The raw gallium that a country makes, before it is cleaned", [
        ("China makes 99% of the raw gallium. Most gallium is a byproduct of bauxite, the ore of aluminum.", ["CHN"], 2026),
        ("China stopped all exports to the United States in December 2024, and lifted this ban for one year in November 2025.", ["CHN", "USA"], 2026)]),
    "aluminum": ("Aluminum: smelters", "The new aluminum from the smelters of a country, without recycled metal", [
        ("China went from 22% in 2004 to 60% in 2024.", ["CHN"], 2026),
        ("Iceland has no row in 2004, and 1.6% of the world for 2014.", ["ISL"], 2016)]),
    "helium": ("Helium: gas fields", "The helium that a country takes from natural gas", [
        ("The United States had 84% in 2004, and a third of that came out of its underground store at Cliffside. In 2024 it had 44%, and Qatar 35%.", ["USA", "QAT"], 2026),
        ("Nothing else keeps things colder than \u2212429 degrees Fahrenheit (\u2212256 \u00b0C) as helium does.", [], 2026)]),
}
URL = {
    2006: "https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/mineral-pubs/mcs/mcs2006.pdf",
    2016: "https://apps.usgs.gov/minerals-information-archives/mcs/mcs2016.pdf",
    2026: "https://pubs.usgs.gov/periodicals/mcs2026/mcs2026.pdf",
}
LICENSE = "https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits"


def table():
    out = {}
    for line in (HERE / "mines.tsv").read_text().splitlines():
        if line.startswith("#"):
            continue
        material, year, total, rows = line.split("\t")
        out.setdefault(material, {})[int(year)] = float(total), {k: float(v) for k, v in (r.split(":") for r in rows.split())}
    return out


def three(x):
    """Three digits, as the tables have; a whole number has no point."""
    y = float(f"{x:.3g}")
    return int(y) if y == int(y) else y


def main():
    found = table()
    assert set(found) == set(MAPS), set(found) ^ set(MAPS)
    for m, (name, counted, facts) in MAPS.items():
        years = [y for y in YEARS if y in found[m]]
        codes = sorted({c for y in years for c in found[m][y][1]})
        for y in years:
            total, rows = found[m][y]
            assert sum(rows.values()) <= total * 1.015, (m, y, "more than the world")
        amount = {c: [found[m][y][1].get(c) for y in years] for c in codes}
        unit = "million cubic meters" if m == "helium" else "tons"
        used = sorted({y + 2 for y in years} | {f[2] for f in facts})
        doc = {
            "id": f"mine-{m}", "name": name, "unit": "% of the world",
            "what": f"{counted}, as a share of the world output of the year.",
            "how": f"The amount of the country divided by the world total, both from the tables of the U.S. Geological Survey, and rounded. The figure for a year comes from the second issue after it, because the next one has only an estimate.",
            "limits": "A country without its own row in the table is not on the map: the table counts it under \u201cother countries\u201d or not at all. Some rows are estimates of the survey. The map shows where a material comes from, not where it is used." + (" Before 2024 the table has no comparable list of countries for this map." if years == [2024] else ""),
            "years": years,
            "amounts": {"unit": unit, "world": [three(found[m][y][0]) for y in years]},
            "values": {c: [None if v is None else three(100 * v / found[m][y][0]) for v, y in zip(amount[c], years)] for c in codes},
            "compare": [],
            "quirks": [{"text": t, "ref": f"mcs{y}", **({"iso": iso} if iso else {})} for t, iso, y in facts],
            "refs": {f"mcs{y}": {"name": f"U.S. Geological Survey, Mineral Commodity Summaries {y}", "url": URL[y], "license": "public domain", "licenseUrl": LICENSE, "use": "data", "read": READ} for y in used},
        }
        doc["amounts"]["values"] = {c: [None if v is None else int(v) if v == int(v) else v for v in amount[c]] for c in codes}
        head = {k: v for k, v in doc.items() if k not in ("values", "amounts")}
        line = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
        rows = lambda d: "{\n" + ",\n".join(f"{line(k)}:{line(v)}" for k, v in d.items()) + "}"
        a = doc["amounts"]
        body = ",\n".join([f"{line(k)}:{line(v)}" for k, v in head.items()] + [f'"values":{rows(doc["values"])}', f'"amounts":{{"unit":{line(unit)},"world":{line(a["world"])},"values":{rows(a["values"])}}}'])
        (OUT / f"mine-{m}.json").write_text("{" + body + "}\n")
    names = json.loads((OUT.parent / "earth" / "countries.json").read_text())["countries"]
    top = lambda m: json.dumps([[names[c]["name"], three(100 * v / found[m][2024][0])] for c, v in sorted(found[m][2024][1].items(), key=lambda x: -x[1])[:3]], ensure_ascii=False)
    print(",\n".join(f' {{"id": "mine-{m}", "name": "{v[0]}", "limits": {LIMITS}, "year": 2024, "top": {top(m)}}}' for m, v in MAPS.items()))
    print(", ".join(f"['mine-{m}', '{v[0]}']" for m, v in MAPS.items()), file=sys.stderr)


main()
