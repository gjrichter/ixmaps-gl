// Does a file open in the browser, and can the loader map it? Reads only its head.
import { decode, parseCsv, parseJsonHead, readHead, recordsOf } from './core/preview.js';
import { LOADER_TYPES } from './catalogs.js';

const HEAD_BYTES = 256 * 1024;
const SAMPLE = 100;               // rows looked at, as in the loader's analyzeSchema()

const no = reason => ({ ok: false, reason });
const num = v => (typeof v === 'number' ? v : parseFloat(String(v ?? '').trim()));
const inWorld = (lat, lon) => Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

// first coordinate pair of a GeoJSON text: metres instead of degrees would draw nothing
function firstPair(text) {
  const m = /"coordinates"\s*:\s*[[\s]*(-?[\d.]+(?:e[-+]?\d+)?)\s*,\s*(-?[\d.]+(?:e[-+]?\d+)?)/i.exec(text);
  return m && [Number(m[1]), Number(m[2])];
}

/** 'yes' | 'projected' | 'no' for sampled records. rules = the loader's { lat, lon, geo } name patterns. */
export function positionOf(records, rules) {
  const names = Object.keys(records[0] || {});
  const lat = names.find(n => rules.lat.test(n)), lon = names.find(n => rules.lon.test(n));
  if (lat && lon) {
    const pairs = records.map(r => [num(r[lat]), num(r[lon])]).filter(p => isFinite(p[0]) && isFinite(p[1]) && (p[0] || p[1]));
    if (pairs.length) return pairs.filter(p => inWorld(p[0], p[1])).length > pairs.length / 2 ? 'yes' : 'projected';
  }
  // a geometry column counts when it holds GeoJSON text, the form that the loader draws
  const geo = names.find(n => rules.geo.test(n) || records.some(r => /"type"\s*:\s*"(Multi)?(Point|LineString|Polygon)"/.test(String(r[n]))));
  if (geo) {
    const pair = records.map(r => firstPair(typeof r[geo] === 'object' ? JSON.stringify(r[geo]) : String(r[geo]))).find(Boolean);
    if (pair) return inWorld(pair[1], pair[0]) ? 'yes' : 'projected';
  }
  return 'no';
}

function inspect(bytes, truncated, format, rules) {
  const magic = String.fromCharCode(...bytes.subarray(0, 15));
  if (!bytes.length) return no('file vuoto');
  if (magic.startsWith('PK')) return no('è uno ZIP');
  if (magic.startsWith('PAR1')) return { ok: true, type: 'parquet', position: 'unknown' };
  if (magic.startsWith('SQLite format 3')) return { ok: true, type: 'gpkg', position: 'unknown' };
  if (magic.startsWith('fgb')) return { ok: true, type: 'flatgeobuf', position: 'unknown' };
  const type = LOADER_TYPES[format];
  if (['parquet', 'gpkg', 'flatgeobuf'].includes(type)) return no('il contenuto non è ' + format);

  const text = decode(bytes, truncated).replace(/^\ufeff/, '').trimStart();
  if (/^<(!doctype\s+html|html|head|body)/i.test(text)) return no('è una pagina web, non dati');
  if (/^<\?xml|^<kml/i.test(text)) return /<kml/i.test(text) ? { ok: true, type: 'kml', position: 'yes' } : no('XML non supportato');

  if (/^[{[]/.test(text)) {
    if (/"type"\s*:\s*"Topology"/.test(text)) return { ok: true, type: 'topojson', position: 'yes' };
    if (/"type"\s*:\s*"Feature(Collection)?"/.test(text)) {
      const pair = firstPair(text);
      let records;
      try { records = recordsOf(parseJsonHead(text, truncated)).length; } catch { /* one feature larger than the head */ }
      if (records === 0) return no('nessun record');
      return { ok: true, type: 'geojson', position: !pair ? 'no' : inWorld(pair[1], pair[0]) ? 'yes' : 'projected', records, truncated };
    }
    // descriptions of data, not data: STAC, a JSON schema, a Frictionless data package
    if (/"stac_version"\s*:|"\$schema"\s*:|"@context"\s*:/.test(text.slice(0, 4096)) || /"(rel|type)"\s*:\s*"(self|Collection|Catalog)"/.test(text.slice(0, 4096))) return no('metadati, non dati');
    let recs;
    try { recs = recordsOf(parseJsonHead(text, truncated)); } catch { return no('JSON non leggibile'); }
    if (!recs.length || typeof recs[0] !== 'object') return no('nessun record');
    return { ok: true, type: 'json', position: positionOf(recs.slice(0, SAMPLE), rules), records: recs.length, truncated, columns: Object.keys(recs[0]) };
  }
  if (type !== 'csv') return no('il contenuto non è ' + format);

  const { rows } = parseCsv(text, Infinity, truncated);
  const header = (rows[0] || []).map(h => h.trim());
  if (header.length < 2 || rows.length < 2) return no('nessuna tabella leggibile');
  const sample = rows.slice(1, SAMPLE + 1).map(r => Object.fromEntries(header.map((h, i) => [h, r[i]])));
  return { ok: true, type: 'csv', position: positionOf(sample, rules), records: rows.length - 1, truncated, columns: header };
}

/** Never rejects: { ok, type, position, records, truncated, columns } or { ok: false, reason }. */
export async function probeFile(file, rules, { signal, timeout = 10000 } = {}) {
  const ctrl = new AbortController();
  const stop = () => ctrl.abort();
  const timer = setTimeout(stop, timeout);
  if (signal?.aborted) stop();
  signal?.addEventListener('abort', stop, { once: true });
  try {
    const res = await fetch(file.url, { signal: ctrl.signal });
    if (!res.ok) return no('HTTP ' + res.status);
    const { bytes, truncated } = await readHead(res, HEAD_BYTES);
    return inspect(bytes, truncated, file.format, rules);
  } catch {
    return ctrl.signal.aborted ? { ...no('nessuna risposta in tempo'), timedOut: true } : no('non accessibile dal browser');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
    ctrl.abort();                 // the head is enough: end the transfer
  }
}
