// Common dataset model shared by all platform adapters.
//
//   item = {
//     id, title, url,            // url = landing page of the dataset
//     description,               // plain text, first 300 chars
//     org, license,              // strings or ""
//     created, modified,         // ISO strings or null
//     tags: [string],
//     views, author, contact,    // optional: only some platforms provide them
//     resources: [{url, format, size, name, generated}],
//     resourceCount,             // only when the platform reports a count but no URLs
//     skip: [field]              // fields this platform does not expose (not penalised in score)
//   }
//
// `generated` marks download URLs that the platform derives from the dataset
// (Socrata/OpenDataSoft exports): counted as resources, not availability-checked.

const ALIASES = {
  'VND.MS-EXCEL': 'XLS',
  'VND.OPENXMLFORMATS-OFFICEDOCUMENT.SPREADSHEETML.SHEET': 'XLSX',
  'VND.OASIS.OPENDOCUMENT.SPREADSHEET': 'ODS',
  'PLAIN': 'TXT',
  'GEO+JSON': 'GEOJSON',
  'LD+JSON': 'JSON-LD',
  'X-ZIP-COMPRESSED': 'ZIP',
  'ZIPPED': 'ZIP',
  'HTM': 'HTML',
  'XHTML+XML': 'HTML',
  'TURTLE': 'TTL',
  'RDF+XML': 'RDF',
  'OCTET-STREAM': '',
  'ESRI SHAPEFILE': 'SHP',
  'SHAPEFILE': 'SHP',
  'TEXT/CSV': 'CSV',
};

const URL_EXT = /\.([a-z0-9]{2,5})(?:[?#]|$)/i;

// Formats a program can read without a vendor tool or a person.
export const MACHINE_FORMATS = new Set([
  'CSV', 'TSV', 'JSON', 'GEOJSON', 'JSON-LD', 'XML', 'XLS', 'XLSX', 'ODS', 'RDF', 'TTL', 'NT',
  'SHP', 'KML', 'KMZ', 'GPKG', 'GML', 'WFS', 'WMS', 'FGB', 'PARQUET', 'GEOPARQUET', 'SPARQL', 'API',
  'FEATURE SERVICE', 'MAP SERVICE', 'ZIP',
]);

export function normFormat(format, url = '') {
  let s = String(format ?? '').trim();
  if (s.includes('/') || s.includes('#')) s = s.split(/[/#]/).pop();   // URIs and mime types
  s = s.replace(/^\./, '').replace(/_SRVC$/i, '').toUpperCase();
  if (s in ALIASES) s = ALIASES[s];
  if (!s && url) {
    const m = String(url).match(URL_EXT);
    if (m) s = (ALIASES[m[1].toUpperCase()] ?? m[1].toUpperCase());
  }
  return s;
}

export function toIso(v) {
  if (v == null || v === '') return null;
  let d;
  if (typeof v === 'number') d = new Date(v > 1e11 ? v : v * 1000);
  else {
    let s = String(v).trim();
    // "2024-01-31T10:00:00.123456" (no zone) is treated as UTC
    if (/^\d{4}-\d{2}-\d{2}T[\d:.]+$/.test(s)) s += 'Z';
    d = new Date(s);
  }
  return isNaN(d) ? null : d.toISOString();
}

export function stripHtml(s, max = 300) {
  if (s == null) return '';
  const t = String(s).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max) : t;
}

export function isHttpUrl(u) {
  return typeof u === 'string' && /^https?:\/\//i.test(u);
}

export function normalizeItem(raw) {
  const resources = (raw.resources || [])
    .filter(r => r && isHttpUrl(r.url))
    .map(r => ({
      url: r.url,
      format: normFormat(r.format, r.url),
      size: r.size ?? null,
      name: r.name || '',
      generated: !!r.generated,
    }));
  const item = {
    id: String(raw.id ?? ''),
    title: stripHtml(raw.title, 300) || stripHtml(raw.id, 300) || '(untitled)',   // blank titles show the id
    url: isHttpUrl(raw.url) ? raw.url : '',
    description: stripHtml(raw.description),
    org: stripHtml(raw.org, 120),
    license: stripHtml(raw.license, 120),
    created: toIso(raw.created),
    modified: toIso(raw.modified),
    tags: (raw.tags || []).map(t => String(t).trim()).filter(Boolean),
    views: Number.isFinite(Number(raw.views)) && raw.views != null ? Number(raw.views) : null,
    author: stripHtml(raw.author, 80),
    contact: stripHtml(raw.contact, 80),
    resources,
    resourceCount: raw.resourceCount ?? resources.length,
    skip: raw.skip || [],
  };
  item.score = score(item);
  return item;
}

// Completeness score 0-100. Fields a platform does not expose (item.skip) are left
// out of both numerator and denominator, so e.g. Dataverse is not punished for a
// search API that carries no license.
export function score(item) {
  const skip = new Set(item.skip || []);
  const checks = [
    ['description', 20, item.description.length >= 30],
    ['license', 20, !!item.license],
    ['resources', 20, item.resourceCount > 0],
    ['format', 15, item.resources.some(r => MACHINE_FORMATS.has(r.format))],
    ['publisher', 10, !!item.org],
    ['modified', 10, !!item.modified],
    ['tags', 5, item.tags.length > 0],
  ];
  let got = 0, max = 0;
  for (const [key, w, ok] of checks) {
    if (skip.has(key)) continue;
    max += w;
    if (ok) got += w;
  }
  return max ? Math.round((got / max) * 100) : 0;
}
