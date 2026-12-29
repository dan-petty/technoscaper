#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11,<3.15"
# dependencies = ["numpy", "rasterio", "shapely", "pyproj", "pillow", "scipy", "requests", "duckdb", "overturemaps", "pmtiles", "h5py", "fsspec", "aiohttp"]
# ///
"""Build a real slab of the Earth for any latitude and longitude, for the Sites scene.

  uv run tools/data/place.py hongkong svalbard      build places that places.json lists
  uv run tools/data/place.py --at 48.85 2.35 paris  build any other place
  uv run tools/data/place.py hq-apple hq-intel      build the head offices of data/companies
  uv run tools/data/place.py --campus hq-apple      mark the buildings of the company again, without a new map
  uv run tools/data/place.py --index                write data/places/index.json

Output: data/places/<id>.json (outlines, city, technology), <id>-height.png (Terrarium code: height in
metres = R * 256 + G + B / 256 - 32768) and <id>.jpg (true-colour image of the same square).

Sources, all free to share and to use commercially, no key needed. The exact list for a place is in its JSON.
  Ground     Mapterhorn tiles of national lidar (licence for each source: https://mapterhorn.com/attribution);
             where only the Copernicus surface model exists: GEDTM30 bare earth, CC BY 4.0, doi.org/10.7717/peerj.19673
  Seabed     US: NOAA NCEI DEM mosaic (public domain). Europe: EMODnet DTM (CC BY 4.0). Elsewhere: GEBCO_2026 (public domain)
  Image      US: USGS National Map aerial images (public domain). Hesse: HVBG DOP20 (no conditions). Elsewhere: Copernicus Sentinel-2 L2A
  City       Overture Maps buildings, building parts, roads, water, infrastructure: ODbL 1.0, (c) OpenStreetMap contributors
  Technology OpenStreetMap tags through qlever.dev: ODbL 1.0
  Heights    Overture (tagged, or lidar); estimates from floors, Microsoft (in Overture; it never sees more than 35 m), Google Open Buildings 2.5D Temporal (CC BY 4.0) or
             Copernicus DEM GLO-30 minus the ground (free, with its notice)
"""
import argparse, hashlib, io, json, math, os, re, subprocess, sys, time
from pathlib import Path
import numpy as np, requests, rasterio, shapely, duckdb
from PIL import Image
from pyproj import CRS, Transformer
from rasterio.crs import CRS as RCRS
from rasterio.transform import Affine, from_bounds
from rasterio.warp import reproject, Resampling
from scipy import ndimage
from shapely import wkt
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import unary_union
import credits  # the words that each license asks for

HERE = Path(__file__).resolve().parent; OUT = HERE.parents[1] / 'data' / 'places'; CONFIG = HERE / 'places.json'
CACHE = Path(os.environ.get('PLACE_CACHE', Path.home() / '.cache' / 'technoscaper-places')); CACHE.mkdir(parents=True, exist_ok=True)
N = 201; PX = 1024; MERC = 20037508.342789244  # height nodes on a side, image pixels on a side, Web Mercator half width
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif,.TIF', GDAL_HTTP_MAX_RETRY='4', GDAL_HTTP_RETRY_DELAY='2', GDAL_NUM_THREADS='1')
WEB = requests.Session(); WEB.headers['User-Agent'] = 'geodata-build/1.0'


def get(url, params=None, data=None, js=None, headers=None, missing_ok=False):
    """Download once, keep in the cache."""
    key = CACHE / hashlib.sha1(json.dumps([url, params, data, js], sort_keys=True).encode()).hexdigest()
    if key.exists(): return key.read_bytes()
    for wait in (2, 6, 15, 0):
        try:
            r = WEB.request('POST' if data or js else 'GET', url, params=params, data=data, json=js, headers=headers, timeout=60)
            if r.status_code == 404 and missing_ok: return None
            r.raise_for_status()
            if b'ExceptionReport' in r.content[:400] or b'ServiceException' in r.content[:400]: raise ValueError(r.text[:600])
            key.write_bytes(r.content); return r.content
        except requests.RequestException as e:
            if not wait: raise
            if getattr(e, 'response', None) is not None and e.response.status_code == 429: wait = min(300, int(e.response.headers.get('Retry-After') or 60))
            print(f'  retry in {wait} s: {e}', file=sys.stderr); time.sleep(wait)


def again(fn):
    """Ask a second, third and fourth time when a server fails for a moment."""
    import aiohttp
    for wait in (3, 10, 30, 0):
        try: return fn()
        except (OSError, aiohttp.ClientError) as e:
            if not wait: raise
            print(f'  retry in {wait} s: {e}', file=sys.stderr); time.sleep(wait)


class Frame:
    """Local square: metres from the centre, x east, y north (z = -y in the files)."""
    def __init__(s, lat, lon, size):
        s.lat, s.lon, s.size, s.half, s.step = lat, lon, size, size / 2, size / (N - 1)
        proj = f'+proj=tmerc +lat_0={lat} +lon_0={lon} +k=1 +x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs'
        s.crs = RCRS.from_string(proj); s.fwd = Transformer.from_crs(4326, CRS(proj), always_xy=True).transform; s.inv = Transformer.from_crs(CRS(proj), 4326, always_xy=True).transform
        h = s.half; edge = [s.inv(x, y) for x in np.linspace(-h, h, 9) for y in np.linspace(-h, h, 9)]; lo = np.min(edge, 0); hi = np.max(edge, 0)
        s.bbox = [float(v) for v in (*lo, *hi)]; s.square = box(-h, -h, h, h)
        s.nodes = Affine(s.step, 0, -h - s.step / 2, 0, -s.step, h + s.step / 2)  # pixel centres are the grid nodes
        s.fine = Affine(10, 0, -h, 0, -10, h); s.nf = round(size / 10)          # 10 m cells for building heights
        s.image = Affine(size / PX, 0, -h, 0, -size / PX, h)
    def warp(s, src, transform, crs, to='nodes', how=Resampling.bilinear, nodata=np.nan):
        n = {'nodes': N, 'fine': s.nf, 'image': PX}[to]; out = np.full((n, n), np.nan, 'float32')
        reproject(src.astype('float32'), out, src_transform=transform, src_crs=crs, dst_transform=getattr(s, to), dst_crs=s.crs, resampling=how, src_nodata=nodata, dst_nodata=np.nan); return out
    def pad(s, m):  # bounding box in degrees with a margin in metres
        dy = m / 111000; dx = dy / math.cos(math.radians(s.lat)); w, a, e, b = s.bbox; return w - dx, a - dy, e + dx, b + dy
    def local(s, g): return shapely.transform(g, s.fwd, interleaved=False)


def cog(url, f, pad=300, band=1):
    """The part of a remote GeoTIFF that covers the square: array, transform, crs."""
    with rasterio.open(url if url.startswith('/') else '/vsicurl/' + url) as d:
        b = rasterio.warp.transform_bounds(4326, d.crs, *f.pad(pad), densify_pts=5); w = d.window(*b).round_offsets().round_lengths()
        a = d.read(band, window=w, boundless=True, fill_value=d.nodata if d.nodata is not None else 0); return a.astype('float32'), d.window_transform(w), d.crs, d.nodata


def tiles(template, z, f, size=512, pad=200):
    """Mosaic of Web Mercator tiles over the square, or None when a tile is missing."""
    n = 2 ** z; w, s, e, b = f.pad(pad); X = lambda lon: (lon + 180) / 360 * n; Y = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    x0, x1, y0, y1 = int(X(w)), int(X(e)), int(Y(b)), int(Y(s)); out = np.zeros(((y1 - y0 + 1) * size, (x1 - x0 + 1) * size, 3), 'uint8')
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            raw = get(template.format(z=z, x=x, y=y), missing_ok=True)
            if not raw: return None
            out[(y - y0) * size:(y - y0 + 1) * size, (x - x0) * size:(x - x0 + 1) * size] = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'))
    r = 2 * MERC / n / size; return out, Affine(r, 0, x0 * size * r - MERC, 0, -r, MERC - y0 * size * r), (x0, x1, y0, y1)


# ---- ground and seabed -------------------------------------------------------------------------------------------
def ground_sources(f, z=12):
    from pmtiles.reader import Reader
    def read(off, n): return get(f'https://download.mapterhorn.com/coverage-index.pmtiles?o={off}&n={n}', headers={'Range': f'bytes={off}-{off + n - 1}'})
    n = 2 ** z; w, s, e, b = f.bbox; X = lambda lon: int((lon + 180) / 360 * n); Y = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n); out = {}; r = Reader(read)
    for x in range(X(w), X(e) + 1):
        for y in range(Y(b), Y(s) + 1): out.update(json.loads(r.get(z, x, y) or '{}'))
    return out


def gedtm(f):
    a, tr, crs, nd = cog('https://s3.opengeohub.org/global/dtm/v1.2/gedtm_rf_m_30m_s_20060101_20151231_go_epsg.4326.3855_v1.2.tif', f); a[(a > 9000) | (a < -500)] = np.nan
    return f.warp(a, tr, crs, how=Resampling.cubic), f.warp(a, tr, crs, 'fine'), {'layer': 'land elevation', 'text': 'GEDTM30, OpenGeoHub, Open-Earth-Monitor project (Ho et al. 2025, doi:10.7717/peerj.19673)', 'licence': 'CC BY 4.0', 'url': 'https://doi.org/10.5281/zenodo.14900181'}


def mend(f, a, b, boxes):
    """b in place of a inside the boxes [west, north, east, south] (local metres, z down), with a soft edge of 100 m."""
    v = np.linspace(-f.half, f.half, len(a)); X, Z = np.meshgrid(v, v); k = np.max([np.minimum.reduce([X - w, e - X, Z - n, s - Z]) for w, n, e, s in boxes], 0); k = (k / 100).clip(0, 1); return a * (1 - k) + np.where(np.isnan(b), a, b) * k


def ground(f, want):
    """Bare earth in metres on the nodes and on 10 m cells, plus its attribution."""
    src = ground_sources(f); national = {k: v for k, v in src.items() if k != 'glo30' and k not in want.get('skip_ground', [])}
    if national and want.get('ground') != 'gedtm':
        for z in (14, 13, 12):
            if t := tiles('https://tiles.mapterhorn.com/{z}/{x}/{y}.webp', z, f): break
        rgb, tr, _ = t; h = rgb[..., 0] * 256. + rgb[..., 1] + rgb[..., 2] / 256. - 32768
        best = sorted(national.values(), key=lambda v: v['resolution']); seen = {v['producer']: v for v in reversed(best)}
        att = [{'layer': 'land elevation', 'text': f"{v['producer']} - {v['name']}, through Mapterhorn", 'licence': v['license'], 'url': v['website']} for v in reversed(seen.values())]
        a, a10 = f.warp(h, tr, RCRS.from_epsg(3857), how=Resampling.average), f.warp(h, tr, RCRS.from_epsg(3857), 'fine')
        if gaps := want.get('gaps'): b, b10, credit = gedtm(f); a, a10 = mend(f, a, b, gaps), mend(f, a10, b10, gaps); att.append({**credit, 'layer': 'land elevation in the gaps of the national model'})
        return a, a10, att
    a, a10, credit = gedtm(f); return a, a10, [credit]


def surface(f):
    """Copernicus DEM GLO-30: heights with roofs and trees, on 10 m cells."""
    out = np.full((f.nf, f.nf), np.nan, 'float32'); w, s, e, b = f.bbox
    for la in range(math.floor(s), math.floor(b) + 1):
        for lo in range(math.floor(w), math.floor(e) + 1):
            n = f"Copernicus_DSM_COG_10_{'N' if la >= 0 else 'S'}{abs(la):02d}_00_{'E' if lo >= 0 else 'W'}{abs(lo):03d}_00_DEM"
            try: a, tr, crs, nd = cog(f'https://copernicus-dem-30m.s3.eu-central-1.amazonaws.com/{n}/{n}.tif', f)
            except rasterio.errors.RasterioIOError: continue
            a[a == 0] = np.nan; g = f.warp(a, tr, crs, 'fine'); out = np.where(np.isnan(out), g, out)
    return out


def seabed(f, kind):
    w, s, e, b = f.pad(3000)
    if kind == 'ncei':
        raw = get('https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_all/ImageServer/exportImage', {'bbox': f'{w},{s},{e},{b}', 'bboxSR': 4326, 'imageSR': 4326, 'size': '900,900', 'format': 'tiff', 'pixelType': 'F32', 'interpolation': 'RSP_BilinearInterpolation', 'f': 'image'})
        att = ('NOAA National Centers for Environmental Information, DEM mosaic (coastal relief models)', 'public domain (U.S. Government work)', 'https://www.ncei.noaa.gov/products/coastal-elevation-models')
    elif kind == 'emodnet':
        raw = get(f'https://ows.emodnet-bathymetry.eu/wcs?service=WCS&version=2.0.1&request=GetCoverage&coverageId=emodnet__mean&format=image/tiff&subset=Lat({s},{b})&subset=Long({w},{e})')
        att = ('EMODnet Digital Bathymetry (DTM), EMODnet Bathymetry Consortium. Not for navigation.', 'CC BY 4.0', 'https://emodnet.ec.europa.eu/en/bathymetry')
    else:
        key = CACHE / f'gebco-{w:.3f}-{s:.3f}-{e:.3f}.npy'; x0, x1, y0, y1 = [int(v * 240) for v in (w + 180, e + 180, s + 90, b + 90)]
        if not key.exists():
            import fsspec, h5py
            grid = again(lambda: h5py.File(fsspec.open('https://dap.ceda.ac.uk/bodc/gebco/global/gebco_2026/ice_surface_elevation/netcdf/GEBCO_2026.nc', block_size=8192).open())['elevation'])
            np.save(key, np.stack([again(lambda: grid[y, x0:x1 + 1]) for y in range(y0, y1 + 1)]))
        a = np.load(key)[::-1].astype('float32'); tr = Affine(1 / 240, 0, x0 / 240 - 180, 0, -1 / 240, (y1 + 1) / 240 - 90)
        return a, tr, RCRS.from_epsg(4326), {'layer': 'seabed', 'text': 'GEBCO Compilation Group (2026) GEBCO 2026 Grid (doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa). Not for navigation.', 'licence': 'public domain', 'url': 'https://www.gebco.net/data-products/gridded-bathymetry-data'}
    with rasterio.MemoryFile(raw) as m, m.open() as d: a = d.read(1).astype('float32'); a[(a < -12000) | (a > 9000)] = np.nan; return a, d.transform, RCRS.from_epsg(4326), dict(zip(('layer', 'text', 'licence', 'url'), ('seabed', *att)))


def depths(f, kind, wet):
    """Depth on the nodes. Values that are not under water are replaced by the nearest real depth."""
    a, tr, crs, att = seabed(f, kind); a[a > -1] = np.nan
    if (~np.isnan(a)).sum() < 10: return np.full((N, N), -3, 'float32'), None  # no real depth here
    i = ndimage.distance_transform_edt(np.isnan(a), return_distances=False, return_indices=True); d = f.warp(a[tuple(i)], tr, crs, how=Resampling.cubic if kind == 'gebco' else Resampling.bilinear)
    shore = ndimage.distance_transform_edt(np.pad(wet, 1, mode='edge'))[1:-1, 1:-1] * f.step  # the first 60 m go down from the quay
    return np.minimum(-3, d * np.clip(shore / 90, .5, 1)), att


# ---- image -------------------------------------------------------------------------------------------------------
def scenes(f, want):
    """Clear Sentinel-2 scenes: a public STAC search, then the cloud mask inside the square."""
    q = {'collections': ['sentinel-2-l2a'], 'bbox': f.bbox, 'datetime': want.get('dates', '2023-01-01T00:00:00Z/2026-12-20T00:00:00Z'), 'limit': 100, 'query': {'eo:cloud_cover': {'lt': want.get('cloud', 12)}}, 'sortby': [{'field': 'properties.eo:cloud_cover', 'direction': 'asc'}]}
    items = json.loads(get('https://earth-search.aws.element84.com/v1/search', js=q))['features']; ok = []
    month = lambda i: int(i['properties']['datetime'][5:7])
    if want.get('months') or abs(f.lat) > 28: items = [i for i in items if month(i) in (want.get('months') or (range(4, 10) if f.lat > 0 else (10, 11, 12, 1, 2, 3)))]  # high sun, short shadows
    for it in items:
        if shape(it['geometry']).contains(box(*f.bbox)) and len(ok) < want.get('tries', 16):
            a, tr, crs, _ = cog(it['assets']['scl']['href'], f, 0); bad = float(np.isin(a, (0, 1, 3, 8, 9, 10)).mean()); ok.append((bad, it))
    ok.sort(key=lambda v: v[0]); return [v for v in ok if v[0] < .08][:want.get('stack', 5)] or ok[:3]


def sentinel(f, want):
    pick = scenes(f, want); stack = []
    for bad, it in pick:
        off = 0 if it['properties'].get('earthsearch:boa_offset_applied', True) else 1000
        stack.append(np.stack([f.warp(*(lambda a, t, c, n: (np.where(a == 0, np.nan, a), t, c))(*cog(it['assets'][k]['href'], f, 100)), 'image', Resampling.cubic) - off for k in ('red', 'green', 'blue')]))
    a = np.nanmedian(np.stack(stack), 0) / 10000; lum = a.mean(0); hi = max(.16, np.nanpercentile(lum, want.get('white', 98.5))); lo = min(np.nanpercentile(c, .5) for c in a); lo = min(max(lo, 0), .05) * .85  # one floor for all colors keeps the balance
    x = np.nan_to_num((a - lo) / (hi - lo)).clip(0, 1.6); x = np.where(x > .8, .8 + (x - .8) * .25, x) ** (1 / 1.9); g = x.mean(0); x = g + (x - g) * 1.12  # soft highlights, small gain in colour
    im = Image.fromarray((x.clip(0, 1).transpose(1, 2, 0) * 255).astype('uint8')); years = sorted({i['properties']['datetime'][:4] for _, i in pick})
    print('  scenes', [(i['id'], round(b, 3)) for b, i in pick])
    return im, {'layer': 'image', 'text': f"Contains modified Copernicus Sentinel data {', '.join(years)} (median of {len(pick)} Sentinel-2 L2A scenes, 10 m)", 'licence': 'free, full and open (Copernicus Sentinel data legal notice)', 'url': 'https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice'}


def picture(f, want):
    kind = want.get('image', 'sentinel')
    if kind == 'sentinel': im, att = sentinel(f, want)
    else:
        if kind == 'usgs':
            src, tr, _ = tiles('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}', 15, f, 256); x = (src / 255.) ** .9; g = x.mean(-1, keepdims=True); src = (g + (x - g) * 1.25).clip(0, 1) * 255  # a little brighter and more colorful
            att = ('USDA NAIP and high resolution aerial images. Map services and data available from U.S. Geological Survey, National Geospatial Program', 'public domain (U.S. Government work)', 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer')
        elif kind == 'hessen':
            t = Transformer.from_crs(4326, 3857, always_xy=True).transform_bounds(*f.pad(60)); wh = 2048
            raw = get('https://www.gds-srv.hessen.de/cgi-bin/lika-services/ogc-free-images.ows', {'service': 'WMS', 'version': '1.1.1', 'request': 'GetMap', 'layers': 'he_dop_rgb', 'styles': '', 'srs': 'EPSG:3857', 'bbox': ','.join(map(str, t)), 'width': wh, 'height': wh, 'format': 'image/png'}); src = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')); tr = from_bounds(*t, wh, wh)
            att = ('Hessische Verwaltung für Bodenmanagement und Geoinformation: digital orthophotos', 'free use without conditions, § 24 HVGG (dl-de/zero-2-0)', 'https://gds.hessen.de')
        im = Image.fromarray(np.stack([f.warp(src[..., k], tr, RCRS.from_epsg(3857), 'image', Resampling.average, None) for k in range(3)], -1).clip(0, 255).astype('uint8')); att = dict(zip(('layer', 'text', 'licence', 'url'), ('image', *att)))
    return im, att


# ---- vector layers -----------------------------------------------------------------------------------------------
def overture(f, kind, cols, where='true'):
    """Rows of one Overture type inside the square; geometry in local metres."""
    p = CACHE / f'ov-{kind}-{f.lat}-{f.lon}-{f.size}.parquet'
    if not p.exists(): subprocess.run([str(Path(sys.executable).parent / 'overturemaps'), 'download', '--bbox=' + ','.join(f'{v:.5f}' for v in f.pad(50)), '-f', 'geoparquet', f'--type={kind}', '-o', str(p)], check=True, capture_output=True, timeout=240)
    c = duckdb.connect(); c.execute('set threads=2; install spatial; load spatial'); q = c.execute(f"select st_aswkb(geometry), {cols} from '{p}' where {where}")
    return [(f.local(shapely.from_wkb(bytes(r[0]))), *r[1:]) for r in q.fetchall()]


OVERTURE = {'layer': 'buildings, roads, water, infrastructure', 'text': '© OpenStreetMap contributors, Overture Maps Foundation, release 2026-12-16', 'licence': 'ODbL 1.0', 'url': 'https://docs.overturemaps.org/attribution/'}
flat = lambda pts: [int(round(v)) for x, y in pts for v in (x, -y)]
polys = lambda g: [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if isinstance(p, Polygon) and not p.is_empty]
lines_of = lambda g: [l for l in (g.geoms if hasattr(g, 'geoms') else [g]) if isinstance(l, LineString) and l.length > 0]


def solid(p):
    """The outline of a polygon as one ring: each hole joins it over the shortest bridge, there and back."""
    p = shapely.geometry.polygon.orient(p); ring = LineString(p.exterior.coords); holes = [LineString(h.coords) for h in p.interiors]
    while holes:
        k = min(range(len(holes)), key=lambda n: ring.distance(holes[n])); hole = holes.pop(k); a, b = shapely.shortest_line(ring, hole).coords
        def start_at(line, q):  # the closed line, turned so that it starts and ends at q
            d = line.project(Point(q)); c = [v for v in line.coords[:-1]]; at = [line.project(Point(v)) for v in c]; at[0] = 0; n = next((m for m, t in enumerate(at) if t > d + 1e-6), len(c)); return [q, *c[n:], *[v for v in c[:n] if Point(v).distance(Point(q)) > 1e-6], q]
        ring = LineString([*start_at(ring, a), *start_at(hole, b), a])
    return ring


def shoreline(f, dtm, low):
    """Land rings: the square minus the sea and minus other water that lies close to sea level."""
    wet = []
    for g, sub, cls in overture(f, 'water', 'subtype, class', "st_geometrytype(geometry) in ('POLYGON','MULTIPOLYGON')"):
        if sub == 'physical' or cls in ('swimming_pool', 'fountain', 'wastewater', 'bay', 'strait'): continue
        g = shapely.make_valid(g).intersection(f.square)
        if sub != 'ocean':
            if g.area < 6000: continue
            p = g.representative_point(); i, j = [int(min(max(v, 0), N - 1)) for v in ((f.half - p.y) / f.step, (p.x + f.half) / f.step)]
            if not dtm[i, j] < low: continue
        wet.append(g)
    sea = unary_union(wet) if wet else Polygon()
    land = f.square.difference(sea.buffer(1.5).buffer(-1.5)) if wet else f.square
    parts = [Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 15000]) for p in polys(land) if p.area > 1200]
    for tol in (2, 3, 5, 8):
        out = [q for p in parts for q in polys(shapely.make_valid(p.simplify(tol))) if q.area > 600]
        if sum(shapely.get_num_coordinates(q) for q in out) < 5000: break
    return [solid(q) for q in out], unary_union(out)


CLASS = {'motorway': 'motorway', 'trunk': 'motorway', 'primary': 'primary', 'secondary': 'primary', 'tertiary': 'street', 'residential': 'street', 'unclassified': 'street', 'living_street': 'street', 'service': 'service', 'track': 'service'}


def roads(f, budget=9000):
    groups = {}
    for g, sub, cls, rf, lf in overture(f, 'segment', 'subtype, class, road_flags, rail_flags', "subtype in ('road','rail')"):
        k = 'rail' if sub == 'rail' else CLASS.get(cls)
        if not k: continue
        s = int(sub == 'rail' and cls in ('subway', 'tram', 'light_rail', 'monorail', 'funicular')); cuts = {0., 1.}; fl = (rf or []) + (lf or [])
        for x in fl: cuts.update(x.get('between') or ())
        cuts = sorted(cuts)
        for a, b in zip(cuts, cuts[1:]):
            m = (a + b) / 2; on = {v for x in fl if not x.get('between') or x['between'][0] <= m <= x['between'][1] for v in x['values']}
            order = {'motorway': 0, 'primary': 1, 'rail': 2 + s * .5}.get(k, 3 if cls == 'tertiary' else 4 if k == 'street' else 5)
            groups.setdefault((order, 'street' if k == 'service' else k, 't' if 'is_tunnel' in on else 'b' if 'is_bridge' in on else '', s), []).append(shapely.ops.substring(g, a, b, normalized=True))
    out, used = [], 0
    for (order, k, flag, s), gs in sorted(groups.items(), key=lambda v: v[0]):
        m = shapely.line_merge(unary_union(gs).intersection(f.square)); ls = [l.simplify(2.5) for l in sorted(lines_of(m), key=lambda l: -l.length) if l.length > (25 if order < 3 else 60)]
        for l in ls:
            if order >= 4 and used > budget: break
            used += len(l.coords); out.append({'k': k, 'p': flat(l.coords), **({flag: 1} if flag else {}), **({'s': 1} if s else {})})
    return out


def google_heights(f):
    """Google Open Buildings 2.5D Temporal, 2023: roof height above ground on 10 m cells, or None outside its area."""
    zone = int((f.lon + 180) // 6) + 1; epsg = (32600 if f.lat >= 0 else 32700) + zone; api = 'https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o'; root = 'https://storage.googleapis.com/open-buildings-temporal-data/'
    names = [i['name'] for i in json.loads(get(api, {'maxResults': 1000, 'prefix': 'v1/manifests/', 'matchGlob': f'v1/manifests/*EPSG_{epsg}_2023*', 'fields': 'items(name)'})).get('items', [])]
    b = rasterio.warp.transform_bounds(4326, epsg, *f.bbox); out = np.full((f.nf, f.nf), np.nan, 'float32'); c = f.crs
    for n in names:
        m = json.loads(get(root + n)); pre = m['uriPrefix'].split('open-buildings-temporal-data/')[1]
        for src in m['tilesets'][0]['sources']:
            t, d = src['affineTransform'], src['dimensions']; x0, y1 = t['translateX'], t['translateY']; x1, y0 = x0 + t['scaleX'] * d['width'], y1 + t['scaleY'] * d['height']
            if x0 > b[2] or x1 < b[0] or y0 > b[3] or y1 < b[1]: continue
            with rasterio.open('/vsicurl/' + root + pre + src['uris'][0]) as r:
                k = next(i + 1 for i, v in enumerate(r.descriptions) if v and 'height' in v); lo, hi = max(b[0], x0), min(b[2], x1); w = r.window(lo, max(b[1], y0), hi, min(b[3], y1)); shape_ = (max(1, round(w.height / 10)), max(1, round(w.width / 10)))
                a = r.read(k, window=w, out_shape=shape_, resampling=Resampling.average); g = f.warp(a, r.window_transform(w) * Affine.scale(w.width / shape_[1], w.height / shape_[0]), r.crs, 'fine')
            out = np.where(np.isnan(out), g, np.fmax(out, g))
    return None if np.isnan(out).all() else out


def buildings(f, want, ground10, bare, keep):
    """The largest and tallest buildings, tall ones first. e = 1: the height is an estimate."""
    att, rows = [], []; at10 = lambda a, p, r=0, q=50: np.nanpercentile(w, q) if (w := a[max(0, int((f.half - p.y) / 10) - r):int((f.half - p.y) / 10) + r + 1, max(0, int((p.x + f.half) / 10) - r):int((p.x + f.half) / 10) + r + 1]).size and not np.isnan(w).all() else np.nan
    def tagged(h, fl, src):  # height and e: 0 tagged or lidar, 1 from floors or Microsoft (which reads a tower as 20 to 35 m), None unknown
        soft = any('height' in (v['property'] or '') and 'Microsoft' in v['dataset'] for v in src or []); return (float(h), 0) if h and not soft else (fl * 3.2 + 1, 1) if fl else (float(h), 1) if h else (0., None)
    parts = {}
    for g, own, h, fl, src in overture(f, 'building_part', 'building_id, height, num_floors, sources'):
        h, e = tagged(h, fl, src)
        if h > 3: parts.setdefault(own, []).extend((p, h, e) for p in polys(shapely.make_valid(g)) if p.area > 25)
    raw = []
    for g, own, h, fl, src, under in overture(f, 'building', 'id, height, num_floors, sources, is_underground'):
        if under: continue
        h, e = tagged(h, fl, src); up = parts.get(own)
        if up:  # a tower on a base: the base takes the outline, each part takes its own height
            top = max(v[1] for v in up); low = min(up, key=lambda v: v[1])
            if not 0 < h < .8 * top and unary_union([v[0] for v in up]).area > .6 * g.area: h, e = low[1:]
            raw += [v for v in up if v[1] > h + 1]
        raw += [(p, h, e) for p in polys(shapely.make_valid(g)) if p.area > 40]
    rise = google_heights(f) if any(e is None for *_, e in raw) else None; how = 'google' if rise is not None else 'surface'
    if rise is None:
        top = surface(f); rise = top - ground10 if bare else top - ndimage.grey_opening(np.nan_to_num(top), size=(21, 21))
    guess = lambda p: at10(rise, p.representative_point(), min(4, int(math.sqrt(p.area) / 24)), 75)
    known = [(h, g) for p, h, e in raw if e == 0 and h > 5 and p.area > 400 and (g := guess(p)) > 3]; scale = min(1.8, max(1., float(np.median([h / g for h, g in known])))) if len(known) > 30 else 1.; used = 0
    for p, h, e in raw:
        if e is not None: rows.append((p, h, e)); continue
        g = guess(p) * scale; used += 1; rows.append((p, float(min(max(0 if np.isnan(g) else g, 6 if p.area > 400 else 3.5), 160 if p.area > 500 else 30)), 1))
    if used and how == 'google': att.append({'layer': 'estimated building heights', 'text': 'Google Open Buildings 2.5D Temporal, 2023', 'licence': 'CC BY 4.0', 'url': 'https://sites.research.google/gr/open-buildings/temporal/'})
    elif used: att.append({'layer': 'estimated building heights', 'text': 'Copernicus DEM GLO-30', 'licence': 'Copernicus WorldDEM-30 licence', 'url': 'https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'})
    print(f'  heights: {how}, scale {scale:.2f} from {len(known)} known, {used} guessed')
    rows.sort(key=lambda r: -(r[0].area ** .8 * r[1] ** 1.3)); out = []
    for p, h, e in rows:
        c = max(polys(p.intersection(f.square.buffer(-1))), key=lambda q: q.area, default=None)
        if c is None or c.area < 40: continue
        r = flat(Polygon(c.exterior).simplify(1.2).exterior.coords[:-1])
        if len(r) < 6: continue
        out.append({'h': round(h, 1), 'p': r, **({'e': 1} if e else {})})
        if len(out) >= keep: break
    return out, len(rows), att


# ---- technology --------------------------------------------------------------------------------------------------
# Overture keeps the OpenStreetMap tags of masts, substations and cables, but not of these
KEYS = {'datacentre': [('telecom', 'data_center'), ('building', 'data_center')], 'cable_landing': [('telecom', 'cable_landing_station')], 'telephone_exchange': [('telecom', 'exchange')], 'launch_pad': [('aeroway', 'launchpad')], 'dish': [('man_made', 'satellite_dish')]}
WORD = {'datacentre': 'Data center', 'cable_landing': 'Cable landing station', 'telephone_exchange': 'Telephone exchange', 'launch_pad': 'Launch pad', 'dish': 'Satellite dish', 'substation': 'Substation', 'mast': 'Communications tower', 'dome': 'Antenna dome'}


def osm_tech(kind):
    """All objects with a technology tag in the world, from one query for each tag."""
    out = {}
    for k, v in KEYS[kind]:
        q = f'''PREFIX osmkey: <https://www.openstreetmap.org/wiki/Key:> PREFIX geo: <http://www.opengis.net/ont/geosparql#>
          SELECT ?s ?w ?n ?e ?o WHERE {{ ?s osmkey:{k} "{v}" . ?s geo:hasGeometry/geo:asWKT ?w . OPTIONAL {{ ?s osmkey:name ?n }} OPTIONAL {{ ?s osmkey:name:en ?e }} OPTIONAL {{ ?s osmkey:operator ?o }} }}'''
        for l in get('https://qlever.dev/api/osm-planet', data={'query': q}, headers={'Accept': 'text/tab-separated-values'}).decode('utf-8').split('\n')[1:]:
            c = l.split('\t')
            if len(c) == 5: out[c[0].strip('<>')] = [c[1].strip('"').split('"^^')[0]] + [x.strip('"') for x in c[2:]]
    return out


def building_sites():
    """Data centers that OpenStreetMap maps as a building under construction."""
    q = 'PREFIX osmkey: <https://www.openstreetmap.org/wiki/Key:> SELECT ?s WHERE { ?s osmkey:telecom "data_center" . { ?s osmkey:building "construction" } UNION { ?s osmkey:construction ?c } }'
    return {l.strip().strip('<>') for l in get('https://qlever.dev/api/osm-planet', data={'query': q}, headers={'Accept': 'text/tab-separated-values'}).decode('utf-8').split('\n')[1:]}


def osm_url(rec):
    m = re.match(r'([nwr])(\d+)', rec or ''); return f"https://www.openstreetmap.org/{dict(n='node', w='way', r='relation')[m[1]]}/{m[2]}" if m else 'https://www.openstreetmap.org/copyright'


RETIRED = {'TAT 11': ('retired in 2004', 'https://en.wikipedia.org/wiki/TAT-11'), 'TAT 12': ('retired in 2008', 'https://en.wikipedia.org/wiki/TAT-12/13'), 'TAT12': ('retired in 2008', 'https://en.wikipedia.org/wiki/TAT-12/13'), 'RIOJA 1': ('retired in 2006', 'https://en.wikipedia.org/wiki/RIOJA-1'), 'RIOJA 2': ('retired in 2006', 'https://en.wikipedia.org/wiki/RIOJA-2'),
           'ME WE2': ('retired in 2006', 'https://en.wikipedia.org/wiki/SEA-ME-WE_3#SEA-ME-WE_2'), 'ME WE3': ('retired in December 2024', 'https://en.wikipedia.org/wiki/SEA-ME-WE_3'), 'ME-WE 3': ('retired in December 2024', 'https://en.wikipedia.org/wiki/SEA-ME-WE_3')}


def clean(name):
    s = re.sub(r'\s+', ' ', re.sub(r'[^\x20-\u024f‘’“”–]+', ' ', name or '')).split(';')[0].replace('|', '/').strip(' -/(),'); return s + ')' * (s.count('(') > s.count(')'))
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:32]


def tech(f, want, at, city, land):
    """Real technology in the square: chosen by hand first (places.json), then tagged objects of OpenStreetMap."""
    feats, lines, ids = [], [], set(); drop = set(want.get('drop', [])); over = want.get('over', {}); cap = {'datacentre': 40, 'cable_landing': 12, 'telephone_exchange': 4, 'launch_pad': 8, 'dish': 30, 'substation': 10, 'mast': 12, 'dome': 200, **want.get('cap', {})}
    def add(kind, name, x, y, note, source, ring=None, h=None, fid=None, approx=0):
        base = fid or slug(name) or kind; i = base; n = 2
        while i in ids: i = f'{base}-{n}'; n += 1
        ids.add(i); d = {'id': i, 'kind': kind, 'name': name, 'x': round(x), 'z': round(-y), 'y': round(float(at(x, y)), 1)}
        if h: d['h'] = round(h, 1)
        d.update(note=note, source=source)
        if ring is not None: d['p'] = flat(ring.simplify(1.5).exterior.coords[:-1])
        if approx: d['approx'] = 1
        feats.append(d)
    def tall(ring):  # the highest measured building or part on this footprint
        return max((b['h'] for b, q in city if not b.get('e') and ring is not None and q.intersects(ring) and ring.buffer(2).contains(q.representative_point())), default=None)
    sites = building_sites()
    def gone(name, tags):  # how to say that a cable is out of service, and the page that says so
        return next((v for k, v in RETIRED.items() if k in name), None) or (('no longer in use', None) if tags.get('disused') == 'yes' else None)
    named = overture(f, 'building', "names.primary, names.common['en'], sources[1].record_id", 'names.primary is not null') if any('match' in m for m in want.get('features', [])) else []; mine = []
    for m in want.get('features', []):  # by the name of a mapped building, or by position
        if 'match' in m:
            hit = max((r for r in named if m['match'] in (r[1], r[2])), key=lambda r: r[0].area, default=None)
            if hit is None: print('  no building named', m['match']); continue
            ring = max(polys(hit[0]), key=lambda q: q.area); p = ring.representative_point(); src = m.get('source') or osm_url(hit[3]); h = tall(ring); mine.append(ring.buffer(15)); add(m['kind'], m['name'], p.x, p.y, m['note'], src, ring, h, m.get('id'))
        else:
            x, y = f.fwd(m['lon'], m['lat']); assert f.square.contains(Point(x, y)), m['name']; mine.append(Point(x, y).buffer(40)); add(m['kind'], m['name'], x, y, m['note'], m['source'], None, m.get('h'), m.get('id'), m.get('approx', 0))
    for kind in KEYS:
        rows = []
        for url, (w, n, e, o) in osm_tech(kind).items():
            m = re.search(r'(-?[\d.]+) (-?[\d.]+)', w); u = '/'.join(url.split('/')[-2:])
            if not m or u in drop or not (f.bbox[0] <= float(m[1]) <= f.bbox[2] and f.bbox[1] <= float(m[2]) <= f.bbox[3]): continue
            g = f.local(wkt.loads(w)); p = g.representative_point()
            if f.square.contains(p): rows.append((-g.area - (1e5 if n or e else 0), url, g, p, clean(e) or clean(n), clean(o), kind == 'datacentre' and url in sites))
        rows.sort(key=lambda r: r[:2]); taken = []
        for _, url, g, p, name, op, site in rows:
            if len(taken) >= cap[kind] or any(p.distance(q) < 12 for q in taken) or (kind != 'dish' and any(q.contains(p) for q in mine)): continue
            if kind == 'telephone_exchange' and not name: continue
            taken.append(p); o = over.get('/'.join(url.split('/')[-2:]), {}); name = o.get('name') or name or (f'{op} {WORD[kind].lower()}' if op else WORD[kind])
            ring = max(polys(g), key=lambda q: q.area, default=None); note = o.get('note') or (f"{WORD[kind]}{f', run by {op}' if op and op.lower() not in name.lower() else ''}{', under construction' if site else ''}.")
            add(o.get('kind', kind), name, p.x, p.y, note, o.get('source') or url, ring if ring is not None and ring.area > 60 else None, tall(ring))
    rows = []
    for g, sub, cls, name, en, tags, h, rec in overture(f, 'infrastructure', "subtype, class, names.primary, names.common['en'], source_tags, height, sources[1].record_id", "class in ('substation','communication_tower','mobile_phone_tower','communication_line','power_line','cable','radar') or (class ilike '%mast%' and class <> 'catenary_mast') or class ilike '%antenna%' or class ilike '%observation%'"):
        t = dict(tags or {}); url = osm_url(rec); u = '/'.join(url.split('/')[-2:]); o = over.get(u, {})
        if u in drop or ('observation' in cls and u not in over): continue  # a lookout tower is not technology, unless places.json says so
        volts = [int(v) for v in re.findall(r'\d{4,}', t.get('voltage') or '')]; kv = max(volts, default=0) / 1000; name = o.get('name') or clean(t.get('name:en') or en or name or t.get('seamark:cable_submarine:name') or t.get('seamark:name')); op = ', '.join(clean(v) for v in (t.get('operator:en') or t.get('operator') or '').split(';') if clean(v))
        if cls in ('communication_line', 'power_line', 'cable'):
            sea = t.get('submarine') == 'yes' or t.get('seamark:type') == 'cable_submarine' or t.get('location') == 'underwater'; kind = 'submarine_cable' if cls == 'communication_line' and sea else 'sea_power_cable' if sea else 'land_cable' if cls == 'communication_line' else 'power_line' if cls == 'power_line' else 'power_cable'
            if kind in ('power_line', 'power_cable') and kv < 60: continue
            for l in lines_of(g.intersection(f.square)): t = {**t, 'gone': gone(name, t)}; rows.append((kind, name or {'submarine_cable': 'Submarine cable', 'sea_power_cable': 'Power cable under the sea', 'land_cable': 'Cable on land'}.get(kind, f'{kv:g} kV line'), l.simplify(4), kv, op.rstrip('.'), url, o, t))
            continue
        p = g.representative_point()
        if not f.square.contains(p): continue
        kind = 'substation' if cls == 'substation' else 'dome' if t.get('tower:construction') == 'dome' else 'mast'; num = re.match(r'[\d.]+', t.get('height') or ''); h = o.get('h') or h or (float(num[0]) if num and float(num[0]) > 5 else None); radar = cls == 'radar' or t.get('tower:type') == 'radar'
        rank = kv * 1e4 + g.area if kind == 'substation' else (h or 0) * 100 + (50 if name else 0); ring = max(polys(g), key=lambda q: q.area, default=None)
        text = o.get('note') or ('Antenna under a protective dome.' if kind == 'dome' else f"{'Radar tower' if radar else WORD[kind]}{f', {kv:g} kV' if kv else ''}{f', run by {op}' if op else ''}.")
        if kind == 'mast' and name and not o.get('name') and not re.search(r'tower|mast|radio|transmi|turm|antenn|repeater|relay|torre|-[AF]M', name, re.I): name += ' tower'
        rows.append((kind, name or (f'{op} {WORD[kind].lower()}' if op and ', ' not in op else 'Radar tower' if radar and kind == 'mast' else WORD[kind]), p, rank, ring if ring is not None and ring.area > 60 else None, h, url, text, o))
    for kind in ('substation', 'mast', 'dome'):
        sel = sorted((r for r in rows if r[0] == kind), key=lambda r: -r[3]); taken = []
        for _, name, p, _, ring, h, url, text, o in sel:
            if len(taken) >= cap[kind] or any(p.distance(q) < (25 if kind != 'dome' else 4) for q in taken): continue
            if name != WORD[kind] and any(d['name'].startswith(name) and Point(d['x'], -d['z']).distance(p) < 500 for d in feats): continue
            if kind == 'substation' and not re.search(r'sub-?\s?station|subesta|umspann|^uw |schaltanlage|power station', name, re.I): name += ' substation'
            taken.append(p); add(kind, name, p.x, p.y, text, o.get('source') or url, ring if kind == 'substation' else None, h)
    ends = []  # points where a mapped sea cable comes ashore
    for r in rows:
        if r[0] == 'submarine_cable': ends += [(Point(c), r[1], r[5], r[7]['gone']) for c in (r[2].coords[0], r[2].coords[-1]) if max(abs(c[0]), abs(c[1])) < f.half - 20 and land.distance(Point(c)) < 150]
    for p in [Point(d['x'], -d['z']) for d in feats if d['kind'] == 'cable_landing']: ends = [e for e in ends if e[0].distance(p) > 350]
    while ends:
        near = [e for e in ends if e[0].distance(ends[0][0]) < 350]; ends = [e for e in ends if e not in near]; names = sorted({e[1] for e in near if e[1] != 'Submarine cable'})
        say = lambda v: ' and '.join([', '.join(v[:-1]), v[-1]] if len(v) > 1 else v); old = {e[1]: e[3][0] for e in near if e[3]}; live = [n for n in names if n not in old]
        text = [f"{say(live)} {'come' if len(live) > 1 else 'comes'} ashore here."] if live else [] if old else ['A sea cable comes ashore here.']
        for how in sorted(set(old.values())): v = sorted(n for n in old if old[n] == how); text.append(f"{say(v)} {'also came' if live else 'came'} ashore here ({how}).")
        add('cable_landing', f'{names[0]} landing' if len(names) == 1 else 'Cable landing', near[0][0].x, near[0][0].y, ' '.join(text), near[0][2])
    groups = {}
    for r in rows:
        if len(r) == 8: groups.setdefault((r[0], r[1], r[4]), []).append(r)
    for (kind, name, _), rs in groups.items():
        for l in lines_of(shapely.line_merge(unary_union([r[2] for r in rs]))):
            if l.length < 60: continue
            i = base = slug(name) or kind; n = 2
            while i in ids: i = f'{base}-{n}'; n += 1
            ids.add(i); d = l.segmentize(120); r = rs[0]; what = {'submarine_cable': 'Submarine data cable', 'sea_power_cable': 'Power cable on the seabed', 'land_cable': 'Data cable on land', 'power_line': 'Overhead power line', 'power_cable': 'Power cable'}[kind]
            old = r[7]['gone']; guess = any('peculative' in (r[7].get(k) or '') for k in ('note', 'fixme')) or 'not known' in (r[7].get('fixme') or '')
            lines.append({'id': i, 'kind': kind, 'name': name, 'p': [v for x, y in d.coords for v in (round(x), round(float(at(x, y)), 1), round(-y))], 'note': r[6].get('note') or f"{what}{', ' + old[0] if old else ''}{f', {r[3]:g} kV' if r[3] else ''}{f', run by {r[4]}' if r[4] else ''}{'. The exact route is not known' if guess else ''}.", 'source': r[6].get('source') or old and old[1] or r[5]})
    lines.sort(key=lambda l: ('submarine_cable', 'sea_power_cable', 'land_cable', 'power_line', 'power_cable').index(l['kind'])); return feats, lines[:want.get('max_lines', 60)]


# ---- one place ---------------------------------------------------------------------------------------------------
def build(pid, want, preview=None):
    t0 = time.time(); print(pid); f = Frame(want['lat'], want['lon'], want.get('size', 6000)); say = lambda s: print(f'  {time.time() - t0:5.1f} s {s}', flush=True)
    dtm, dtm10, gsrc = ground(f, want); say(f'ground {np.nanmin(dtm):.0f} to {np.nanmax(dtm):.0f} m, {[a["text"][:50] for a in gsrc]}')
    rings, land = shoreline(f, np.nan_to_num(dtm), want.get('low', 5)); xs = np.linspace(-f.half, f.half, N); X, Y = np.meshgrid(xs, -xs); dry = shapely.contains_xy(land.buffer(.5), X, Y); att = [OVERTURE, *gsrc]
    h = np.maximum(.5, np.where(np.isnan(dtm), 0, dtm)); blind = False
    if not dry.all(): d, a = depths(f, want.get('seabed', 'gebco'), ~dry); h = np.where(dry, h, d); blind = a is None; att += [a] if a else []; say(f'sea {100 * (1 - dry.mean()):.0f} %, down to {h.min():.0f} m')
    im, a = picture(f, want); att.append(a); say('image')
    bare = not gsrc[0]['text'].startswith('GEDTM30'); city, total, extra = buildings(f, want, dtm10, bare, want.get('buildings', 2200)); att += extra; est = sum('e' in b for b in city); say(f'buildings {len(city)} of {total}, {est} heights estimated')
    way = roads(f); say(f'roads {len(way)}')
    at = lambda x, y: ndimage.map_coordinates(h, [[(f.half - y) / f.step], [(x + f.half) / f.step]], order=1, mode='nearest')[0]
    shapes = [(b, Polygon(np.array(b['p']).reshape(-1, 2) * [1, -1])) for b in city]; feats, lines = tech(f, want, at, shapes, land); say(f'features {len(feats)}, lines {len(lines)}')
    att.append({'layer': 'technology positions', 'text': '© OpenStreetMap contributors, read through qlever.dev on 23 December 2026', 'licence': 'ODbL 1.0', 'url': 'https://www.openstreetmap.org/copyright'})
    notes = ['x east, z south, y up, metres, origin at the center. Heights are close to mean sea level.', f'Land cells are at least +0.5 m and water cells at most -3 m. {100 * est // max(1, len(city))} % of the building heights are estimates (e = 1): floors x 3.2 m, or a height read from an aerial or satellite image or model.', 'roads: t = 1 tunnel, b = 1 bridge, s = 1 metro or tram. features: h = height above y, p = footprint. lines: p = [x, y, z, ...]. Sea cables are drawn as mapped in OpenStreetMap: a chart position, not a survey, and some of them are out of service.', *want.get('notes', [])]
    if blind: notes.append('No open depth survey covers this water: rivers and docks are drawn 3 m deep.')
    if not bare: notes.append('No open lidar here: the ground is a 30 m model of the bare earth, so small steps and cuttings are missing.')
    inland = bool(dry.all()); base = float(np.floor(h.min())) if inland else 0
    site = {'name': want['name'], 'center': {'lat': f.lat, 'lon': f.lon}, 'size': [f.size, f.size], 'grid': {'nx': N, 'nz': N, 'step': f.step, 'file': f'places/{pid}-height.png', 'min': round(float(h.min()), 1), 'max': round(float(h.max()), 1), 'base': base}, 'image': f'places/{pid}.jpg', 'inland': inland, 'land': [{'p': flat(r.coords)} for r in rings], 'buildings': city, 'roads': way, 'features': feats, 'lines': lines, 'notes': notes, 'attribution': credits.place(att)}
    OUT.mkdir(parents=True, exist_ok=True); v = np.round(h * 10) / 10 + 32768; Image.fromarray(np.stack([v // 256, v % 256 // 1, np.round(v % 1 * 256).clip(0, 255)], -1).astype('uint8')).save(OUT / f'{pid}-height.png', optimize=True)
    (OUT / f'{pid}.json').write_text(json.dumps(site, ensure_ascii=False, separators=(',', ':')))
    for q in (86, 82, 78, 74, 70, 64):
        im.save(OUT / f'{pid}.jpg', quality=q, optimize=True, progressive=True)
        if (OUT / f'{pid}.jpg').stat().st_size < want.get('jpg', 390) * 1000: break
    size = {p.name: p.stat().st_size // 1000 for p in (OUT / f'{pid}.json', OUT / f'{pid}-height.png', OUT / f'{pid}.jpg')}; say(f'{size}, {sum(size.values())} kB')
    if preview: draw(site, h, im, Path(preview) / f'{pid}.png')


def draw(site, h, im, path):
    """Check sheet: outlines over the image, and the shaded relief."""
    from PIL import ImageDraw, ImageFont
    S = 1500; half = site['size'][0] / 2; P = lambda p, n=2: [((p[i] + half) / half / 2 * S, (p[i + n - 1] + half) / half / 2 * S) for i in range(0, len(p), n)]; a = im.resize((S, S), Image.LANCZOS); d = ImageDraw.Draw(a); font = ImageFont.load_default(15)
    for b in site['buildings']: d.line(P(b['p'] + b['p'][:2]), fill=(255, 220, 90), width=1)
    for r in site['roads']: d.line(P(r['p']), fill={'motorway': (255, 90, 60), 'primary': (255, 160, 90), 'rail': (220, 120, 255)}.get(r['k'], (210, 210, 210)), width=2 if r['k'] != 'street' else 1)
    for l in site['land']: d.line(P(l['p']), fill=(0, 255, 255), width=2)
    for l in site['lines']: d.line(P(l['p'], 3), fill=(0, 255, 90) if 'power' not in l['kind'] else (90, 140, 255), width=3)
    for k in site['features']: x, y = P([k['x'], k['z']])[0]; d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(255, 0, 90), outline=(255, 255, 255)); d.text((x + 8, y - 8), f"{k['name']}", fill=(255, 255, 255), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
    gy, gx = np.gradient(h, site['grid']['step']); s = np.clip(.55 + (-gx * .6 + -gy * -.6) * 1.2, 0, 1); n = (h - h.min()) / max(1, np.ptp(h)); land = h > 0; c = np.where(land[..., None], np.stack([.55 + .4 * n, .6 + .25 * n, .4 + .4 * n], -1), np.stack([.1 + .3 * n, .25 + .5 * n, .5 + .5 * n], -1)) * (s[..., None] * .8 + .35)
    r = Image.fromarray((c.clip(0, 1) * 255).astype('uint8')).resize((S // 2, S // 2), Image.BICUBIC); out = Image.new('RGB', (S + S // 2, S), 'black'); out.paste(a, (0, 0)); out.paste(r, (S, 0)); out.paste(im.resize((S // 2, S // 2), Image.LANCZOS), (S, S // 2)); out.save(path)


def index(conf):
    """List of all places that exist, Marseille included."""
    rows = []
    for pid, c in conf.items():
        files = {k: v for k, v in c.get('files', {'json': f'data/places/{pid}.json', 'height': f'data/places/{pid}-height.png', 'image': f'data/places/{pid}.jpg'}).items() if (OUT.parents[1] / v).exists()}
        if 'json' not in files: continue
        s = json.loads((OUT.parents[1] / files['json']).read_text()); rows.append({'id': pid, 'name': c['name'], 'country': c['country'], 'lat': c['lat'], 'lon': c['lon'], 'why': c['why'], 'size': s['size'], 'files': files})
    (OUT / 'index.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1)); print(f'index: {len(rows)} places')


# How each company is written in the names, operators and owners of OpenStreetMap, near its own head office only.
OWNERS = {'accenture': 'accenture', 'adi': 'analog devices', 'alphabet': 'google|alphabet', 'amazon': 'amazon', 'amd': r'\bamd\b|advanced micro', 'amgen': 'amgen', 'amphenol': 'amphenol', 'anthropic': 'anthropic', 'apple': r'\bapple\b', 'applied': 'applied materials', 'arista': 'arista', 'broadcom': 'broadcom|vmware', 'cisco': r'\bcisco\b', 'costco': 'costco', 'crowdstrike': 'crowdstrike', 'asml': r'\basml\b', 'shopify': 'shopify', 'dell': r'\bdell\b', 'gilead': 'gilead', 'arm': r'\barm\b(?! chair)', 'pepsico': 'pepsi|frito', 'tmobile': 't-mobile', 'applovin': 'applovin', 'intuitive': 'intuitive surgical', 'fortinet': 'fortinet', 'vertex': 'vertex pharm', 'pdd': 'pinduoduo|pdd holdings|temu', 'adp': r'\badp\b|automatic data', 'salesforce': 'salesforce', 'ibm': r'\bibm\b', 'intel': r'\bintel\b', 'kla': r'\bkla\b', 'lam': 'lam research', 'linde': r'\blinde\b', 'marvell': 'marvell', 'meta': r'\bmeta\b|facebook', 'micron': 'micron tech', 'microsoft': 'microsoft', 'netflix': 'netflix', 'nvidia': 'nvidia', 'oracle': 'oracle', 'palantir': 'palantir', 'paloalto': 'palo alto networks', 'qualcomm': 'qualcomm', 'seagate': 'seagate', 'spacex': 'spacex|starbase', 'tesla': 'tesla|gigafactory', 'ti': 'texas instruments', 'walmart': 'walmart', 'wdc': 'western digital', 'tsmc': r'\btsmc\b|taiwan semiconductor|台積|台灣積體電路', 'openai': 'openai', 'samsung': 'samsung electronics|삼성전자|삼성디지털시티|samsung digital city', 'databricks': 'databricks'}
NOT_OFFICE = re.compile('gasoline|fuel|market|pharmacy|supercenter|proposed|city hall|transit center', re.I)  # shops, plans that do not stand yet, the town of Starbase, and a bus station with the name of a sponsor
OWNED = 'google|alphabet|amazon|advanced micro|amgen|amphenol|anthropic|^apple|applied materials|arista|broadcom|vmware|cisco|costco|crowdstrike|intel|^kla|lam research|linde|marvell|^meta|facebook|micron|microsoft|netflix|nvidia|oracle|palantir|palo alto networks|qualcomm|seagate|spacex|starbase|tesla|texas instruments|walmart|western digital|analog devices|accenture|^ibm|^asml|shopify|^dell|gilead|^arm( |$)|pepsi|frito|^t-mobile|applovin|intuitive surgical|fortinet|vertex pharm|pinduoduo|pdd holdings|^adp|automatic data|salesforce|tsmc|taiwan semiconductor|台積|台灣積體電路|openai|samsung electronics|삼성전자|삼성디지털시티|databricks'


def owned():
    """Buildings and grounds of the world that OpenStreetMap gives to one of these companies: {url: [outline, tags]}."""
    out = {}
    for key, extra in (('name', 'building'), ('name', 'landuse'), ('operator', 'building'), ('operator', 'landuse'), ('owner', 'building')):
        q = f'''PREFIX osmkey: <https://www.openstreetmap.org/wiki/Key:> PREFIX geo: <http://www.opengis.net/ont/geosparql#> PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> PREFIX osm: <https://www.openstreetmap.org/>
SELECT ?s ?v ?b ?w WHERE {{ ?s osmkey:{key} ?v . ?s osmkey:{extra} ?b . FILTER(REGEX(?v, "{OWNED}", "i")) . ?s geo:hasGeometry/geo:asWKT ?w . }}'''
        for l in get('https://qlever.dev/api/osm-planet', data={'query': q}, headers={'Accept': 'text/tab-separated-values'}).decode('utf-8').split('\n')[1:]:
            c = l.split('\t')
            if len(c) == 4 and 'POLYGON' in c[3][:14]: out.setdefault(c[0].strip('<>'), [c[3].strip('"').split('"^^')[0], {}])[1].update({key: c[1].strip('"'), extra: c[2].strip('"')})
    return out


def campus(pid, world):
    """Mark what belongs to the company on the map of its head office: o = 1 at its buildings, and a list of names and grounds. A house is private, so it stays out."""
    path = OUT / f'{pid}.json'; site = json.loads(path.read_text()); f = Frame(site['center']['lat'], site['center']['lon'], site['size'][0]); who = re.compile(OWNERS[pid.removeprefix('hq-')], re.I); near = box(*f.pad(0)); halls, grounds = [], []
    for url, (w, t) in world.items():
        words = [t.get(k, '') for k in ('name', 'operator', 'owner')]
        if not any(who.search(x) for x in words) or NOT_OFFICE.search(' '.join(words)) or t.get('building') in ('house', 'proposed', 'roof', *(['retail'] if pid in ('hq-costco', 'hq-walmart') else [])): continue
        g = wkt.loads(w)
        if not g.intersects(near): continue
        for q in polys(f.local(g).buffer(0).intersection(f.square)): (grounds if 'landuse' in t else halls).append((q, clean(t.get('name', '')), url))
    mine = unary_union([q for q, *_ in halls + grounds]); home = []
    for b in site['buildings']:
        b.pop('o', None); b.pop('i', None); q = Polygon(np.array(b['p']).reshape(-1, 2) * [1, -1]).buffer(0)
        if q.is_empty: continue
        if mine.contains(q.representative_point()) or q.intersection(mine).area > .5 * q.area: b['o'] = 1
        yards = [r for g, *_ in halls if len(g.interiors) and Polygon(g.exterior).intersection(q).area > .7 * max(q.area, Polygon(g.exterior).area) for r in g.interiors if Polygon(r).area > 150]
        if yards: b['i'] = [flat(Polygon(r).simplify(1).exterior.coords) for r in yards]  # a building around a yard
        home.append((q.distance(Point(0, 0)), b))
    d, b = min(home, key=lambda x: x[0])
    if d < 60: b['o'] = 1  # the building at the address of the head office
    seen = set(); names = sorted(({'name': n, 'x': round(p.x), 'z': round(-p.y), 'area': round(q.area), 'source': u} for q, n, u in halls if len(n or '') > 2 and q.area > 200 for p in [q.representative_point()]), key=lambda x: -x['area'])
    names = [x for x in names if not (x['name'] in seen or seen.add(x['name']))]
    site['campus'] = {'buildings': sum('o' in b for b in site['buildings']), 'mapped': len(halls) + len(grounds) > 0, 'names': names[:40], 'grounds': [{'name': n, 'p': flat(q.simplify(2).exterior.coords), 'source': u} for q, n, u in grounds]}
    layer = 'sites of the company'; site['attribution'] = credits.place([a for a in site['attribution'] if a.get('layer') != layer] + [{'layer': layer, 'text': '© OpenStreetMap contributors, read through qlever.dev on ' + time.strftime('%-d %B %Y'), 'licence': 'ODbL 1.0', 'url': 'https://www.openstreetmap.org/copyright'}])
    path.write_text(json.dumps(site, ensure_ascii=False, separators=(',', ':'))); print(f"{pid}: {site['campus']['buildings']} buildings, {len(names)} names, {len(grounds)} grounds, home at {d:.0f} m")


def office(pid):
    """The head office of a company: hq-<id> of data/companies/<id>.json."""
    hq = json.loads((OUT.parent / 'companies' / f"{pid.removeprefix('hq-')}.json").read_text())['hq']; return {'lat': hq['lat'], 'lon': hq['lon'], 'name': f"{hq['name']}, {hq['city']}", 'size': 3000}


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('ids', nargs='*'); a.add_argument('--at', nargs=2, type=float, metavar=('LAT', 'LON')); a.add_argument('--size', type=int, default=6000); a.add_argument('--index', action='store_true'); a.add_argument('--campus', action='store_true', help='only mark the sites of the company on head office maps that exist'); a.add_argument('--preview', help='folder for check sheets'); o = a.parse_args(); conf = json.loads(CONFIG.read_text())
    for pid in o.ids:
        if not o.campus: build(pid, {'lat': o.at[0], 'lon': o.at[1], 'name': pid, 'size': o.size} if o.at else conf.get(pid) or office(pid), o.preview)
    if any(p.startswith('hq-') for p in o.ids): world = owned(); [campus(p, world) for p in o.ids if p.startswith('hq-')]
    if o.index: index(conf)
