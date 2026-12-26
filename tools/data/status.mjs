// Writes data/status.json: one reading of every status feed in src/live/status.js, with the feeds that a browser may not read.
// Run: node tools/data/status.mjs [output file]. Node 20.19 or later, no dependencies. Sources and terms: `providers` in src/live/status.js.
// Licences: GPS = work of the United States Government, public domain. NOAA = public domain (https://www.weather.gov/disclaimer).
// Galileo = (c) EU 2011-2026, reuse with this line (https://www.gsc-europa.eu/terms-of-use). GeoCables = CC BY 4.0 (https://geocables.com/developers).
// All other providers publish a feed but no licence for its words: this file then stores only a level and our own counts, no text of theirs.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { providers, readAll } from '../../src/live/status.js';

const out = process.argv[2] || fileURLToPath(new URL('../../data/status.json', import.meta.url));
const get = (url, options) => fetch(url, { ...options, headers: { 'user-agent': 'status-snapshot/1.0' } });
const records = await readAll(providers, { live: false, get, wait: 25 });
if (records.every(r => r.level === 'unknown')) { console.error('No feed gave a reading, so the file stays as it is.'); process.exit(1); }
const attribution = [
  { what: 'GPS constellation', text: 'GPS Operational Advisory, U.S. Coast Guard Navigation Center.', licence: 'Public domain (work of the U.S. Government)', url: 'https://www.navcen.uscg.gov/gps-constellation' },
  { what: 'Galileo constellation', text: '\u00a9 EU 2011-2026. European GNSS Service Centre.', licence: 'Reuse authorized with acknowledgment of the source', url: 'https://www.gsc-europa.eu/terms-of-use' },
  { what: 'Space weather', text: 'NOAA Space Weather Prediction Center.', licence: 'Public domain', url: 'https://www.weather.gov/disclaimer' },
  { what: 'Submarine cable alarms and country connectivity', text: 'GeoCables (https://geocables.com), CC BY 4.0. Counts made for this project.', licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/', url: 'https://geocables.com/developers' },
  { what: 'Status of companies and exchanges', text: 'Read from the public status feed of each provider. Levels and counts in our own words. Not endorsed by the providers.', licence: 'Facts only; no text of the providers is stored' },
];
await writeFile(out, JSON.stringify({ at: new Date().toISOString(), records, attribution }, null, 1) + '\n');
for (const r of records) console.log(r.level.padEnd(12), r.name.padEnd(36), r.text);
