"""Earth by day and by night: data/earth/color.jpg, night.jpg (4096x2048) and color-s.jpg, night-s.jpg (2048x1024).

Sources, all from NASA Global Imagery Browse Services (GIBS), no key: https://nasa-gibs.github.io/gibs-api-docs/
  Land by day: MODIS_Combined_L3_Nadir-BRDF_Daily (MCD43A4: MODIS on Terra and Aqua, 500 m, cloud and view angle corrected), 2026.
  Gaps by day: BlueMarble_NextGeneration (MODIS, 2004).
  City lights: VIIRS_NOAA20_GapFilled_BRDF_Corrected_DayNightBand_Radiance (VJ146A2: VIIRS on NOAA-20, 500 m, moonlight removed), 2026.
  Terms: NASA data are CC0 unless marked; credit asked.
    https://www.earthdata.nasa.gov/engage/open-data-services-software-policies/data-use-guidance
Sea and large lakes by day: not a photograph. The sea is a tint from the depth in <cache>/earth-sums.npz, made by earth_height.py
(run that first, with the same cache folder); the lakes are Natural Earth 1:10m shapes (public domain) in one tint.
Land is repaired in two places: sun glint on small islands and in lakes, and the last cloud on wet mountains of the tropics.
Run: uv run --with numpy,pillow,scipy,pyshp tools/data/earth_imagery.py <cache folder>   (about 12 500 small tiles, 3 connections)
"""
import http.client, io, sys, threading, time
import numpy as np, shapefile
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw
from scipy.ndimage import binary_dilation, gaussian_filter, maximum_filter, percentile_filter

CACHE, OUT = Path(sys.argv[1]), Path(__file__).resolve().parents[2] / 'data/earth'
W, H = 4096, 2048
DAY, NIGHT = 'MODIS_Combined_L3_Nadir-BRDF_Daily', 'VIIRS_NOAA20_GapFilled_BRDF_Corrected_DayNightBand_Radiance'
NORTH = ['06-10', '06-26', '07-12', '07-28', '08-13', '08-29', '09-14']  # northern summer: green, little snow
SOUTH = ['01-10', '01-26', '02-11', '02-27', '03-15', '11-13', '11-29', '12-15']
OTHER = ['03-27', '04-08', '05-02', '05-22', '10-04', '10-20']  # with the two lists above: the whole year, for the tropics
DARK = ['01-18', '02-17', '03-19', '04-17', '06-15', '08-12', '09-11', '10-10', '11-09', '12-09']  # near new moon
local = threading.local()


def fetch(path):
    f = CACHE / 'gibs' / path.replace('wmts/epsg4326/best/', '').replace('default/', '').replace('500m/', '')
    if f.exists():
        return f.read_bytes()
    for wait in (1, 3, 9, 27):
        try:
            c = local.c = getattr(local, 'c', None) or http.client.HTTPSConnection('gibs.earthdata.nasa.gov', timeout=30)
            c.request('GET', '/' + path, headers={'User-Agent': 'data-build/1.0'})
            r = c.getresponse()
            body = r.read()
            if r.status == 200:
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_bytes(body)
                return body
        except (OSError, http.client.HTTPException):
            pass
        local.c = None
        time.sleep(wait)
    raise SystemExit(f'no tile: {path}')


def tile(layer, day, z, r, c, ext, mode='RGB'):
    when = f'2026-{day}/' if day else ''
    return np.asarray(Image.open(io.BytesIO(fetch(f'wmts/epsg4326/best/{layer}/default/{when}500m/{z}/{r}/{c}.{ext}'))).convert(mode))


def shrink(a, w, h):
    return np.asarray(Image.fromarray(a.astype('f4'), 'F').resize((w, h), Image.BOX))


def low(s, q):
    """The value at share q of the valid values along axis 0. NaN where there is none."""
    s, n = np.sort(s, 0), (~np.isnan(s)).sum(0)
    return np.take_along_axis(s, (np.maximum(n - 1, 0) * q).astype(int)[None], 0)[0]


def day_tile(rc):
    """Typical colour of the clear days. Rows near the equator use the whole year, the others their own summer.
    The 35th percentile, not the median: what is left of cloud, haze, snow and grey tile edges is brighter than the land.
    On the ice of Antarctica it is the other way round, so there the 80th."""
    r, c = rc
    s = np.stack([tile(DAY, d, 4, r, c, 'jpeg') for d in NORTH + SOUTH + OTHER]).astype('f4')
    void = (abs(s - 128) < 6).all(-1)  # flat grey is "no data"; JPEG smears it over some pixels around
    s[binary_dilation(void, np.ones((1, 3, 3)), 3) & (np.ptp(s, -1) < 40) | void] = np.nan
    n, k = len(NORTH), len(NORTH + SOUTH)
    lat = 90 - (r * 512 + np.arange(512) + .5) * 180 / 5120
    q = np.where(lat > -60, .35, .8)[:, None, None]
    year, north, south = (low(x, q) for x in (s, s[:n], s[n:k]))
    pull = np.clip((abs(lat) - 12) / 16, 0, 1)[:, None, None]
    summer = np.where((lat > 0)[:, None, None], north, south)
    out = np.where(np.isnan(summer), year, year * (1 - pull) + summer * pull)
    old, gap = tile('BlueMarble_NextGeneration', '', 4, r, c, 'jpeg').astype('f4'), np.isnan(out)
    if gap.any() and 0 < r < 8:  # Blue Marble is darker and more olive: give it the tone of the land around the gap
        both = ~gap & (old.max(-1, keepdims=True) > 30)
        now, then = (gaussian_filter(np.where(both, x, 0), (40, 40, 0)) for x in (out, old))
        old *= np.where(then > .5, np.clip(now / np.maximum(then, .5), 1, 3), 1)
    return np.where(gap, np.minimum(old, 255), out)


def sea(depth):
    """A calm tint: pale on the shelf, dark over the deep plains."""
    at = np.array([0, 20, 60, 150, 400, 1500, 3500, 5500, 8000])
    rgb = np.array([[74, 128, 142], [58, 112, 134], [44, 94, 124], [34, 78, 112], [26, 62, 98], [19, 47, 82], [13, 35, 67], [9, 26, 54], [6, 18, 42]])
    return np.dstack([np.interp(depth, at, rgb[:, i]) for i in range(3)])


def lakes(full):
    """Large open lakes, and all lakes on the map. Dry and salt lakes on the map are bright in the imagery: not in the first."""
    h, w = full.shape[:2]
    out, every = Image.new('L', (w, h)), Image.new('L', (w, h))
    with shapefile.Reader(f'{CACHE}/ne_10m_lakes.zip') as f:
        for s in f.iterShapeRecords():
            x0, y0, x1, y1 = s.shape.bbox
            size = (x1 - x0) * (y1 - y0) * np.cos(np.radians(y0))
            if size < .2:
                continue
            one = Image.new('L', (w, h))
            ends = [*s.shape.parts, len(s.shape.points)]
            for i, (a, b) in enumerate(zip(ends, ends[1:])):  # the first ring is the shore, the others are islands
                ImageDraw.Draw(one).polygon([((x + 180) / 360 * w, (90 - y) / 180 * h) for x, y in s.shape.points[a:b]], fill=0 if i else 255)
            every = ImageChops.lighter(every, one)
            seen = full[np.asarray(one) > 0]
            r, g, b = np.median(seen, 0) if len(seen) else (0, 0, 0)
            if size > 1.2 and np.median(seen) < 45 or size > .3 and r > 40 and b >= g - 1:  # dark water, or glint
                print('lake', s.record['name'], flush=True)
                out = ImageChops.lighter(out, one)
    return np.asarray(out) / 255., np.asarray(every) > 0


def repair(full, fine, high):
    """Replace two false colors by the mean of the good land around them: sun glint of shallow sea that spills on small islands
    (pink and purple), and the last cloud on wet mountains of the tropics (grey or blue, and brighter than the land around it)."""
    out, lat = full.copy(), abs(90 - (np.arange(5120) + .5) * 180 / 5120)[:, None]
    (r, g, b), light = (full[..., i] for i in range(3)), full.mean(-1)
    shore = maximum_filter(fine < 200, 9) & (lat < 60) & (light < 190)
    glint = shore & (b > g - 4) & (r > g + 5)
    grey = (lat < 22) & (high < 4300) & (r < b + 4) & (g < b + 9)
    plain = ((fine > 250) & ~glint & ~grey).astype('f4')
    around = gaussian_filter(light * plain, 12, mode='wrap') / np.maximum(gaussian_filter(plain, 12, mode='wrap'), 1e-3)
    bad = (fine > 0) & (glint | grey & (light > np.maximum(50, around + 8)))
    left = bad.copy()
    for wide in (1.5, 5, 15):
        w = gaussian_filter(plain, wide, mode='wrap')
        now = left & (w > .02)
        for i in range(3):
            out[..., i][now] = gaussian_filter(full[..., i] * plain, wide, mode='wrap')[now] / w[now]
        left &= ~now
    out[left] = 88, 96, 70  # an island far from other land
    print(f'repaired {bad.sum()} of {(fine > 0).sum()} land cells, {left.sum()} of them far from other land', flush=True)
    return out, bad


def day(pool):
    s, done = np.load(CACHE / 'earth-sums.npz'), CACHE / 'day-full.npy'
    if not done.exists():
        rows = [np.concatenate(list(pool.map(day_tile, [(r, c) for c in range(20)])), 1) for r in range(10)]
        np.save(done, np.concatenate(rows).astype('u1'))
    full = np.load(done).astype('f4')
    high = Image.fromarray(s['height'].astype('f4'), 'F').resize((10240, 5120), Image.BILINEAR)
    lake, every = lakes(full)
    full, bad = repair(full, s['fine'], np.asarray(high))
    lake = np.maximum(lake, every & bad)  # glint in a lake is water
    mask = (s['fine'] / 255.) ** 2 * (1 - maximum_filter(lake, 3))  # shore pixels of the imagery hold water, so they count less
    share = shrink(mask, W, H)
    land = np.dstack([shrink(full[..., i] * mask, W, H) for i in range(3)]) / np.maximum(share, 1e-6)[..., None]
    land = 255 * (land / 255) ** .88  # the GIBS picture is a little dark
    land[H * 5 // 6:][share[H * 5 // 6:] < 1e-3] = 245
    for y in range(H * 5 // 6, H, 32):  # south of 60 S: pixels narrow towards the pole, so wipe the grey specks of cloud along the row
        wide = 2 * int(2 / np.cos(np.radians(90 - (y + 16) * 180 / H))) + 1
        land[y:y + 32] = percentile_filter(land[y - 2:y + 34], 70, (5, wide, 1), mode='nearest')[2:34]
    lake = np.where(share < 1e-3, 1, shrink(lake, W, H))[..., None]  # 1 also where no dry land is left in the pixel
    land = land * (1 - lake) + sea(np.full((1, 1), 100)) * lake
    a = s['land'][..., None]
    img = land * a + sea(np.maximum(0, -s['height'].astype('f4'))) * (1 - a)
    save(img, 'color', 93)


def night_tile(rc, lut):
    r, c = rc
    s = np.stack([lut[tile(NIGHT, d, 5, r, c, 'png')[..., 0]] for d in DARK])
    m = np.nan_to_num(low(s, .5))
    return m.reshape(256, 2, 256, 2).mean((1, 3))


def night(pool):
    xml = ET.fromstring(fetch('colormaps/v1.3/VIIRS_DayNightBand_At_Sensor_Radiance.xml'))
    lut = np.full(256, np.nan, 'f4')
    for e in xml.iter('ColorMapEntry'):
        if e.get('nodata') != 'true':
            lo, hi = map(float, e.get('value').strip('[]()').split(','))
            lut[int(e.get('rgb').split(',')[0])] = (lo + min(hi, 40)) / 2  # the layer stops at 38 nW/(cm2 sr)
    full = np.zeros((5120, 10240), 'f4')
    grid = [(r, c) for r in range(20) for c in range(40)]
    for (r, c), t in zip(grid, pool.map(lambda g: night_tile(g, lut), grid)):
        full[r * 256:r * 256 + 256, c * 256:c * 256 + 256] = t
    r = shrink(full, W, H)
    glow = gaussian_filter(percentile_filter(r, 20, 21, mode='wrap'), 8, mode='wrap')  # snow, haze and aurora are wide and weak
    lat = abs(90 - (np.arange(H) + .5) * 180 / H)[:, None]
    r = np.maximum(0, r - np.minimum(glow, 1) - .15 - np.clip((lat - 60) / 10, 0, 1) * .6) * (lat < 79)
    save(255 * np.log1p(r / .5) / np.log1p(40 / .5), 'night', 98)  # back to nW/(cm2 sr): 0.5 * (81 ** (v / 255) - 1). 98: below it JPEG adds false light


def save(img, name, q):
    im = Image.fromarray(np.clip(np.rint(img), 0, 255).astype('u1'))
    im.save(OUT / f'{name}.jpg', quality=q, optimize=True, progressive=True, subsampling=0)
    im.resize((W // 2, H // 2), Image.BOX).save(OUT / f'{name}-s.jpg', quality=q, optimize=True, progressive=True)


if __name__ == '__main__':
    with ThreadPoolExecutor(3) as pool:
        for job in sys.argv[2:] or ('day', 'night'):
            globals()[job](pool)
