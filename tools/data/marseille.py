# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "scipy", "pillow", "pyproj", "shapely", "tifffile", "py7zr"]
# ///
"""Makes data/places/marseille.jpg and marseille-height.png for the square of data/site.json.

Run: uv run tools/data/marseille.py [cache folder]    (first run: about 500 MB of downloads)

Image: IGN Ortho-Express 2026, 20 cm, flight of 16 April 2026. It uses the same photographs as BD ORTHO, but it is
  rectified on the surface model, so roofs lie on their footprints. BD ORTHO shifts the roof of a tall tower by more than 10 m.
Land:  IGN LiDAR HD terrain model, flight of June and July 2021. RGE ALTI fills cells without data. It also
  replaces LiDAR ground that stands more than 3 m above it on the low port land: ships in dry docks, heaps, a ramp.
Sea:   Litto3D PACA 2015 (Shom and IGN) where the airborne laser reached the seabed (about one cell in ten is interpolated
  between laser points by the producer). The other water cells use the depths of data/site.json: EMODnet Digital Bathymetry,
  with a correction near the laser strip, and an estimate of -11 m in four basins. Not for navigation.
Licences: IGN and Shom: Licence Ouverte / Open Licence 2.0, https://www.data.gouv.fr/pages/legal/licences/etalab-2-0
  Records: https://www.data.gouv.fr/datasets/ortho-express , .../mnt-lidar-hd , .../rge-alti-r and
  https://services.data.shom.fr/geonetwork/srv/api/records/BATHYMETRIE_LITTO3D_PACA_2015.xml
  EMODnet: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
  The shoreline in the height file is the land polygon of data/site.json: (c) OpenStreetMap contributors, ODbL 1.0,
  https://www.openstreetmap.org/copyright. The image has no OpenStreetMap data.
"""
import json, math, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, py7zr, tifffile
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import distance_transform_edt, gaussian_filter, label, map_coordinates
from shapely import contains_xy, union_all
from shapely.geometry import Polygon

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(sys.argv[1] if len(sys.argv) > 1 else Path(tempfile.gettempdir()) / "technoscaper-marseille")
CACHE.mkdir(parents=True, exist_ok=True)
SITE = json.loads((ROOT / "data/site.json").read_text())
H, LAT, LON = 2000, SITE["center"]["lat"], SITE["center"]["lon"]
X0, Y0, SPAN = 888400, 6248800, 4400  # Lambert-93 box that holds the square, in metres
E2, A, F = 0.00669437999014, 6378137.0, math.radians(LAT)
MX = math.radians(1) * A / math.sqrt(1 - E2 * math.sin(F) ** 2) * math.cos(F)
MZ = math.radians(1) * A * (1 - E2) / (1 - E2 * math.sin(F) ** 2) ** 1.5
L93 = Transformer.from_crs(4326, 2154, always_xy=True)


def lambert(x, z):
    """Local metres (x east, z south) to Lambert-93."""
    return L93.transform(LON + x / MX, LAT - z / MZ)


def fetch(url, name):
    out = CACHE / name
    if not out.exists():
        subprocess.run(["curl", "-sfL", "--retry", "2", "-A", "Mozilla/5.0", url, "-o", f"{out}.part"], check=True)
        Path(f"{out}.part").rename(out)
    return out


def ign(layer, key, size, kind):
    """A layer of the open IGN map service over the box, as four parts of size x size pixels."""
    rows = []
    for j in (1, 0):
        row = []
        for i in (0, 1):
            s = SPAN // 2
            box = f"{X0 + i * s},{Y0 + j * s},{X0 + (i + 1) * s},{Y0 + (j + 1) * s}"
            fmt, ext = ("image/jpeg", "jpg") if kind == "rgb" else ("image/x-bil;bits=32", "bil")
            p = fetch("https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&STYLES=&CRS=EPSG:2154"
                      f"&LAYERS={layer}&BBOX={box}&WIDTH={size}&HEIGHT={size}&FORMAT={fmt}", f"{key}_{i}{j}.{ext}")
            row.append(np.asarray(Image.open(p).convert("RGB")) if kind == "rgb" else np.fromfile(p, "<f4").reshape(size, size))
        rows.append(np.concatenate(row, 1))
    return np.concatenate(rows, 0)


def pick(raster, x, z):
    """Nearest pixel of a box raster at local x, z."""
    e, n = lambert(x, z)
    k = raster.shape[0] / SPAN
    return raster[((Y0 + SPAN - n) * k).astype(int), ((e - X0) * k).astype(int)]


def image():
    src, n, sub = ign("ORTHOIMAGERY.ORTHOPHOTOS.RVB-EXPRESS.2026", "exp", 4400, "rgb"), 2048, 4
    step, out = 2 * H / n, np.zeros((n, n, 3), "f4")
    axis = -H + (np.arange(n) + 0.5) * step
    for a in range(sub):
        for b in range(sub):
            x, z = np.meshgrid(axis + ((a + 0.5) / sub - 0.5) * step, axis + ((b + 0.5) / sub - 0.5) * step)
            out += pick(src, x, z)
    big = Image.fromarray((out / sub**2 + 0.5).astype("u1"))
    big.save(ROOT / "data/places/marseille.jpg", quality=84, optimize=True, progressive=True)


def seabed():
    """Litto3D heights at 1 m, only where the source mask names a laser or sounder survey; NaN elsewhere."""
    grid = np.full((SPAN, SPAN), np.nan, "f4")
    for pack in ("0885_6255", "0890_6255", "0885_6250", "0890_6250"):
        z7 = fetch("https://services.data.shom.fr/INSPIRE/telechargement/prepackageGroup/LITTO3D_PACA_2015_PACK_DL/"
                   f"prepackage/{pack}/file/{pack}.7z", f"{pack}.7z")
        with py7zr.SevenZipFile(z7) as z:
            names = [m for m in z.namelist() if re.search(r"_08(88|89|90|91|92)_62(49|5[0-4])_(MNT|SRC)_\d+_\w+\.(asc|tif)$", m) and ".." not in m]
            z.extract(path=CACHE / "litto3d", targets=names)
    for f in (CACHE / "litto3d").glob("*/*/MNT1m/*.asc"):
        e, n = (int(v) * 1000 for v in re.search(r"FRA_(\d+)_(\d+)_MNT_", f.name).groups())  # north-west corner
        h = np.loadtxt(f, skiprows=6, dtype="f4")
        code = tifffile.imread(next(f.parents[1].glob("Masque_Source/*.tif")))
        h[(code < 20) | (code >= 50) | (h < -500) | (h > -0.5)] = np.nan
        r, c = Y0 + SPAN - n, e - X0
        a, b = slice(max(0, r), min(SPAN, r + 1000)), slice(max(0, c), min(SPAN, c + 1000))
        grid[a, b] = h[a.start - r:a.stop - r, b.start - c:b.stop - c]
    return grid


def height():
    ring = lambda p: np.reshape(p, (-1, 2))
    land = union_all([Polygon(ring(r["p"]), [ring(h) for h in r.get("holes", [])]).buffer(0) for r in SITE["land"]])
    lidar = ign("IGNF_LIDAR-HD_MNT_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93", "mnt", 2200, "bil")
    rge = ign("ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES", "rge", 1100, "bil")
    laser, n, step = seabed(), 401, 10
    x, z = np.meshgrid(np.arange(n) * step - H, np.arange(n) * step - H)
    frac, top, deep, hits = (np.zeros((n, n)) for _ in range(4))
    for dx in range(-4, 5, 2):
        for dz in range(-4, 5, 2):
            u, v = np.clip(x + dx, 1 - H, H - 1), np.clip(z + dz, 1 - H, H - 1)  # the land polygon stops at the edge
            on, a, b, s = contains_xy(land, u, v), pick(lidar, u, v), pick(rge, u, v), pick(laser, u, v)
            t = np.where((a < -50) | ((b < 5) & (a > b + 3)), b, a)
            frac, top = frac + on / 25, top + np.where(on, t, 0) / 25
            hits, deep = hits + ~np.isnan(s), deep + np.nan_to_num(s)
    is_land = frac >= 0.4  # the same rule as data/site.json, so a narrow breakwater stays closed
    top = np.maximum(top / np.maximum(frac, 1e-6), 1.0)

    g = SITE["grid"]
    coarse = np.array(g["elev"], float).reshape(g["nz"], g["nx"])
    near = distance_transform_edt(coarse > 0, return_distances=False, return_indices=True)
    base = map_coordinates(coarse[tuple(near)], [(z + H) / g["step"], (x + H) / g["step"]], order=1, mode="nearest")
    parts, _ = label(~is_land)
    sea = parts == parts[350, 50]  # the open sea, west of the breakwater
    known = sea & (hits > 0)
    gap = np.where(known, deep / np.maximum(hits, 1) - base, 0)  # laser minus EMODnet, faded out with distance
    dist, near = distance_transform_edt(~known, return_indices=True)
    soft = gaussian_filter(gap, 8) / np.maximum(gaussian_filter(known.astype(float), 8), 1e-3)
    fill = np.where(sea & ~known, soft[tuple(near)] * np.exp(-dist * step / 300), gap)
    bed = base + fill
    for m in (sea, ~is_land & ~sea):
        w = np.maximum(gaussian_filter(m.astype(float), 1), 1e-6)
        bed = np.where(m, gaussian_filter(np.where(m, bed, 0), 1) / w, bed)
    bed = np.where(known, base + gap, bed)  # smooth only the estimated cells: measured cells stay as measured
    out = np.where(is_land, top, np.minimum(bed, -5.0))

    code = np.round((out + 32768) * 16).astype("i8") * 16  # steps of 1/16 m
    rgb = np.stack([code >> 16, (code >> 8) & 255, code & 255], -1).astype("u1")
    Image.fromarray(rgb).save(ROOT / "data/places/marseille-height.png", optimize=True)
    np.savez(CACHE / "check.npz", out=out, land=is_land, sea=sea, known=known, base=base, laser=np.where(hits > 0, deep / np.maximum(hits, 1), np.nan))
    print("land", out[is_land].min(), out[is_land].max(), "water", out[~is_land].min(), out[~is_land].max(), "laser share of the open sea", known.sum() / sea.sum())


if __name__ == "__main__":
    image()
    height()
