// Preview of the first rows of a resource: streams at most MAX_BYTES, then parses.
// Supported: CSV/TSV (delimiter guessed) and JSON/GeoJSON. Works in browser and Node >= 18.

import { wrapProxy } from './net.js';

export const PREVIEW_FORMATS = new Set(['CSV', 'TSV', 'JSON', 'GEOJSON']);
const MAX_BYTES = 512 * 1024;
const MAX_COLS = 20;
const MAX_CELL = 120;

// ---------------------------------------------------------------- reading
export async function readHead(res, limit) {
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  let truncated = false;
  while (got < limit) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    if (got >= limit) truncated = true;
  }
  if (truncated) reader.cancel().catch(() => {});
  const bytes = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) { bytes.set(c, o); o += c.length; }
  return { bytes, truncated };
}

export function decode(bytes, truncated = false) {
  // a BOM is dropped by TextDecoder; windows-1252 is the usual fallback for old portal exports
  const utf8 = new TextDecoder('utf-8', { fatal: true });
  // A head cut at an arbitrary byte may end inside a multi-byte character, which is not a real
  // encoding error: when `truncated`, drop 0-3 trailing bytes (longest partial character) and retry.
  // Complete files are never trimmed (a Latin-1 file ending in "é" must not lose that letter).
  for (let cut = 0; cut <= (truncated ? 3 : 0) && cut <= bytes.length; cut++) {
    try { return utf8.decode(bytes.subarray(0, bytes.length - cut)); } catch { /* try a shorter head */ }
  }
  return new TextDecoder('windows-1252').decode(bytes);
}

// ---------------------------------------------------------------- CSV
// Guess the delimiter from the header line only: data rows can hold thousands of commas inside
// quoted cells (GeoJSON shapes) and would outvote the real delimiter.
function sniffDelimiter(text) {
  const header = text.slice(0, text.search(/\r?\n/) < 0 ? text.length : text.search(/\r?\n/)).replace(/"[^"]*"/g, '');
  let best = ',', bestN = 0;
  for (const d of [',', ';', '\t', '|']) {
    const n = header.split(d).length - 1;
    if (n > bestN) { best = d; bestN = n; }
  }
  return best;
}

// `dropPartial`: the text was cut off, so a final row without a newline is incomplete and is skipped.
export function parseCsv(text, limit, dropPartial = false) {
  const delim = sniffDelimiter(text);
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length && rows.length < limit; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
      else cell += ch;
    } else if (ch === '"' && cell === '') quoted = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (!dropPartial && rows.length < limit && (cell !== '' || row.length)) { row.push(cell); rows.push(row); }
  return { rows, delimiter: delim };
}

// ---------------------------------------------------------------- JSON
export function recordsOf(json) {
  if (Array.isArray(json)) return json;
  if (json && Array.isArray(json.features)) return json.features.map(f => ({ ...(f.properties || {}), geometry: f.geometry?.type }));
  for (const k of ['records', 'results', 'result', 'data', 'items', 'rows']) {
    if (json && Array.isArray(json[k])) return json[k];
    if (json && Array.isArray(json[k]?.records)) return json[k].records;
  }
  const arr = json && typeof json === 'object' ? Object.values(json).find(v => Array.isArray(v)) : null;
  return arr || [];
}

// A truncated JSON file cannot be parsed whole. Cut it back to the last complete element of
// the first array and close every open container, e.g. '{"records":[{"a":1},{"a":2},{"a"' ->
// '{"records":[{"a":1},{"a":2}]}'. Strings and escapes are tracked so brackets inside text are ignored.
export function parseJsonHead(text, truncated) {
  try { return JSON.parse(text); } catch (e) { if (!truncated) throw e; }
  const stack = [];          // open containers: ']' or '}'
  let inStr = false, esc = false;
  let arrayDepth = -1;       // stack depth right after the first '[' opened
  let cut = -1, cutStack = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '[' || c === '{') {
      stack.push(c === '[' ? ']' : '}');
      if (c === '[' && arrayDepth < 0) arrayDepth = stack.length;
    } else if (c === ']' || c === '}') {
      stack.pop();
      // an element of the first array just closed
      if (arrayDepth > 0 && stack.length === arrayDepth) { cut = i; cutStack = stack.slice(); }
    }
  }
  if (cut < 0) throw new Error('JSON is too large to preview from its first 512 KB');
  return JSON.parse(text.slice(0, cut + 1) + cutStack.reverse().join(''));
}

function cellText(v) {
  if (v == null) return '';
  const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
  return s.length > MAX_CELL ? s.slice(0, MAX_CELL) + '…' : s;
}

// ---------------------------------------------------------------- public API
/** Turn raw text into { columns, rows, ... }. `format` is a normalised format (CSV, JSON, ...). */
export function parsePreview(text, format, { rows: n = 10, truncated = false } = {}) {
  let header, data, records, note = '';
  if (format === 'JSON' || format === 'GEOJSON') {
    const recs = recordsOf(parseJsonHead(text.trim(), truncated));
    if (!recs.length) throw new Error('No records found in this JSON');
    records = recs.length;
    const objects = recs.slice(0, n).map(r => (r && typeof r === 'object' && !Array.isArray(r)) ? r : { value: r });
    header = [...new Set(objects.flatMap(o => Object.keys(o)))];
    data = objects.map(o => header.map(k => o[k]));
  } else {
    const { rows } = parseCsv(text.replace(/^\ufeff/, ''), Infinity, truncated);   // whole head: also counts records
    if (!rows.length) throw new Error('The file is empty');
    header = rows[0];
    data = rows.slice(1, n + 1);
    records = rows.length - 1;
  }
  const totalCols = header.length;
  if (totalCols > MAX_COLS) { header = header.slice(0, MAX_COLS); data = data.map(r => r.slice(0, MAX_COLS)); note = `columns ${MAX_COLS} of ${totalCols}`; }
  return {
    columns: header.map(cellText),
    rows: data.map(r => header.map((_, i) => cellText(r[i]))),
    note,
    truncated,
    records,   // records found in the bytes read; a lower bound when truncated
  };
}

/** Fetch the head of a resource and preview it. Rejects with a readable Error. */
export async function fetchPreview(resource, { proxy = '', rows = 10, signal, timeout = 20000 } = {}) {
  if (!PREVIEW_FORMATS.has(resource.format)) throw new Error(`No preview for ${resource.format || 'this'} files`);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  signal?.addEventListener('abort', () => ctrl.abort(), { once: true });
  try {
    let res;
    try {
      res = await fetch(wrapProxy(proxy, resource.url), { signal: ctrl.signal });
    } catch (e) {
      if (ctrl.signal.aborted) throw new Error('Timed out');
      throw new Error(proxy ? `Could not load through the proxy (${e.message})`
        : 'Blocked by the browser (CORS) or unreachable. Set a proxy to preview this file.');
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = (res.headers.get('content-type') || '').toLowerCase();
    if (type.includes('text/html')) throw new Error('The link returns a web page, not data');
    const { bytes, truncated } = await readHead(res, MAX_BYTES);
    ctrl.abort();   // stop the transfer; the head is all we need
    return parsePreview(decode(bytes, truncated), resource.format, { rows, truncated });
  } finally {
    clearTimeout(timer);
  }
}
