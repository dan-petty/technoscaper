"""Global elevation, land and seabed: data/earth/height.webp (4096x2048) and height-s.webp (2048x1024).

Sources
  GEBCO_2026 Grid and its type identifier (TID) grid, GeoTIFF, 15 arc-seconds. Public domain, credit asked.
    https://www.gebco.net/data-products/gridded-bathymetry-data  (gebco_2026_geotiff.zip 4.2 GB, gebco_2026_tid_geotiff.zip 0.1 GB)
    terms: https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use
  Natural Earth 1:10m land and lakes (only to know dry land below sea level). Public domain.
    https://naciscdn.org/naturalearth/10m/physical/ne_10m_land.zip and ne_10m_lakes.zip
Run: uv run --with numpy,scipy,pillow,rasterio,pyshp tools/data/earth_height.py <cache folder with the four zips>
  It also writes <cache>/earth-sums.npz (land share of each pixel), which earth_imagery.py reads.

One output pixel covers 21 x 21 grid cells. A plain mean moves the coast at steep shores and drowns small islands, so land and
sea cells are averaged apart and the larger share gives the value: above 0 is land, below 0 is sea, 0 is not used.
Dry land below sea level (Caspian lowland, Dead Sea shore, Death Valley) keeps its true negative height.
"""
import sys
import numpy as np, rasterio, shapefile
from pathlib import Path
from PIL import Image
from rasterio.features import rasterize
from rasterio.windows import Window
from scipy.sparse import csr_matrix

CACHE, OUT = Path(sys.argv[1]), Path(__file__).resolve().parents[2] / 'data/earth'
W, H, Q = 4096, 2048, 21600  # output size, cells in one 90 degree source tile
N = W // 4  # output pixels in one source tile
FINE = 2560  # the same for the land share on the 10240 x 5120 grid of the imagery
TILES = [(la, lo) for la in (90, 0) for lo in (-180, -90, 0, 90)]


def shapes(name, keep=lambda r: True):
    with shapefile.Reader(f'{CACHE / name}.zip') as f:
        return [s.shape.__geo_interface__ for s in f.iterShapeRecords() if keep(s.record.as_dict())]


def weights(n):
    """Sparse n x 21600 matrix: the share of each source cell that falls in each of n pixels. Pixel edges cut cells."""
    e, j = np.arange(n + 1) * Q / n, np.arange(Q)
    i = np.minimum(np.searchsorted(e, j, 'right') - 1, n - 1)
    first = np.minimum(j + 1, e[i + 1]) - j
    cut = first < 1
    return csr_matrix((np.r_[first, 1 - first[cut]], (np.r_[i, i[cut] + 1], np.r_[j, j[cut]])), (n, Q))


MEAN, SHARE = weights(N), weights(FINE)


def tile(la, lo, land, caspian):
    box = f'n{la:.1f}_s{la - 90:.1f}_w{lo:.1f}_e{lo + 90:.1f}_geotiff.tif'
    grid = rasterio.open(f'/vsizip/{CACHE}/gebco_2026_geotiff.zip/gebco_2026_{box}')
    kind = rasterio.open(f'/vsizip/{CACHE}/gebco_2026_tid_geotiff.zip/gebco_2026_tid_{box}')
    out = {k: np.zeros((N, N)) for k in ('land', 'high', 'deep')} | {'fine': np.zeros((FINE, FINE))}
    for y in range(0, Q, 720):
        w = Window(0, y, Q, 720)
        h, t = grid.read(1, window=w), kind.read(1, window=w)
        T = rasterio.transform.from_origin(lo, la - y / 240, 1 / 240, 1 / 240)
        dry = rasterize(land, (720, Q), transform=T, default_value=1, dtype='u1') if land else np.zeros((720, Q), 'u1')
        if caspian:
            dry &= ~rasterize(caspian, (720, Q), transform=T, default_value=1, dtype='u1')
        on = (h > 0) | (t == 0) | (dry == 1)
        for k, v in dict(land=on, fine=on, high=np.where(on, h, 0), deep=np.where(on, 0, h)).items():
            m = SHARE if k == 'fine' else MEAN
            out[k] += m[:, y:y + 720] @ (m @ v.T.astype('f8')).T
    out['fine'] = np.rint(out['fine'] / (Q / FINE) ** 2 * 255).astype('u1')
    return out


def heights(land, high, deep, cells):
    with np.errstate(all='ignore'):
        up, down = high / land, deep / (cells - land)
    up = np.where(up > 0, np.maximum(1, np.rint(up)), np.minimum(-1, np.rint(up)))
    return np.where(land >= cells / 2, up, np.minimum(-1, np.rint(down))).astype('i4')


def save(h, name):
    for below, step in ((-200, 2), (-1000, 4), (-3000, 8)):  # finer than the error of the grid at sea, and a smaller file
        h = np.where(h < below, h // step * step, h)
    v = h + 32768  # Terrarium: metres = r * 256 + g + b / 256 - 32768. Whole metres, so b is 0.
    Image.fromarray(np.dstack([v >> 8, v & 255, v * 0]).astype('u1')).save(OUT / name, lossless=True, quality=80)


if __name__ == '__main__':
    land, caspian = shapes('ne_10m_land'), shapes('ne_10m_lakes', lambda r: 'Caspian' in (r.get('name') or ''))
    total, fine = {k: np.zeros((H, W)) for k in ('land', 'high', 'deep')}, np.zeros((FINE * 2, FINE * 4), 'u1')
    for la, lo in TILES:
        part = CACHE / f'earth-{la}-{lo}.npz'
        if not part.exists():
            np.savez_compressed(part, **tile(la, lo, land, caspian if la == 90 and lo == 0 else None))
        for k, v in np.load(part).items():
            n, to = (FINE, fine) if k == 'fine' else (N, total[k])
            y, x = (90 - la) // 90 * n, (lo + 180) // 90 * n
            to[y:y + n, x:x + n] = v
        print(la, lo, flush=True)
    cells = (Q / N) ** 2
    np.savez_compressed(CACHE / 'earth-sums.npz', land=(total['land'] / cells).astype('f4'), fine=fine, height=heights(cells=cells, **total).astype('i2'))
    save(heights(cells=cells, **total), 'height.webp')
    half = {k: v.reshape(H // 2, 2, W // 2, 2).sum((1, 3)) for k, v in total.items()}
    save(heights(cells=cells * 4, **half), 'height-s.webp')
