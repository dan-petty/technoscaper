"""The credits that the licenses ask for, in one place. The builders use them. Alone, this script corrects the credits in the data files:

  python3 tools/data/credits.py && node tools/sources.mjs
"""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / 'data'

# The address of each license. CC BY 4.0 and ODbL 1.0 want it beside the data.
LINK = {
    'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
    'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
    'ODbL 1.0': 'https://opendatacommons.org/licenses/odbl/1-0/',
    'Licence Ouverte / Etalab 2.0': 'https://www.data.gouv.fr/pages/legal/licences/etalab-2-0',
    'Open Government Licence v3.0': 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
    'Open Government Data License, version 1.0': 'https://data.gov.tw/license',
    'Datenlizenz Deutschland - Zero - Version 2.0': 'https://www.govdata.de/dl-de/zero-2-0',
    'Copernicus WorldDEM-30 licence': 'https://docs.sentinel-hub.com/api/latest/static/files/data/dem/resources/license/License-COPDEM-30.pdf',
}

# Some owners give the words of the credit. Address of the source: (text to show, license).
ASKED = {
    'https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc': (
        '© Environment Agency copyright and/or database right 2022. All rights reserved. LIDAR Composite Digital Terrain Model (DTM) 1 m, through Mapterhorn',
        'Open Government Licence v3.0'),
    'https://data.gov.tw/en/datasets/169807': (
        'Department of Land Administration, MOI 2024, 20-meter grid digital terrain model Taiwan, through Mapterhorn. The Open Data is made available to the public under the '
        'Open Government Data License, User can make use of it when complying to the condition and obligation of its terms. Open Government Data License: https://data.gov.tw/license',
        'Open Government Data License, version 1.0'),
    'https://pid.geoscience.gov.au/dataset/ga/89644': (
        'Based on Digital Elevation Model (DEM) of Australia derived from LiDAR 5 Metre Grid by Geoscience Australia which is © Commonwealth of Australia and is provided under a '
        'Creative Commons Attribution 4.0 International Licence and is subject to the disclaimer of warranties in section 5 of that licence. Through Mapterhorn',
        'CC BY 4.0'),
    'https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM': (
        'Building heights produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; '
        'all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30',
        'Copernicus WorldDEM-30 licence'),
    'https://docs.overturemaps.org/attribution/': (
        '© OpenStreetMap contributors, Overture Maps Foundation, release 2026-12-16. Where OpenStreetMap has no outline of a building, it comes from one of these, by region: Microsoft ML Buildings '
        '(ODbL 1.0), Google Open Buildings, Esri Community Maps contributors, or Qian Shi et al., doi:10.5281/zenodo.8174931 (all CC BY 4.0). Some roads come from TomTom, and some heights from '
        'Microsoft and USGS 3DEP lidar',
        'ODbL 1.0'),
}

# The last credit of each place says what we did, and under which license the file is.
CHANGED = {'layer': 'this file', 'text': 'The sources above, changed for this project: cut to the area, resampled, simplified, merged and rounded', 'licence': 'ODbL 1.0'}


def credit(a):
    """One credit with the asked words and the address of its license."""
    a = dict(a)
    if a.get('url') in ASKED: a['text'], a['licence'] = ASKED[a['url']]
    if a.get('licence') in LINK: a['licenceUrl'] = LINK[a['licence']]
    return a


def place(credits):
    """The credits of a place file."""
    return [credit(a) for a in [*(a for a in credits if a.get('layer') != CHANGED['layer']), CHANGED]]


if __name__ == '__main__':
    def write(path, d, **how): path.write_text(json.dumps(d, ensure_ascii=False, **how) + '\n', encoding='utf-8')
    for p in [DATA / 'site.json', *sorted((DATA / 'places').glob('*.json'))]:
        if p.name == 'index.json': continue
        d = json.loads(p.read_text()); d['attribution'] = place(d['attribution']); write(p, d, separators=(',', ':'))
    for name, how in (('world.json', {'separators': (',', ':')}), ('status.json', {'indent': 1})):
        p = DATA / name; d = json.loads(p.read_text()); d['attribution'] = [credit(a) for a in d['attribution']]; write(p, d, **how)
