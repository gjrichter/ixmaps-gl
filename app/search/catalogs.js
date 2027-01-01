// The catalogues that the data search asks. Each search() resolves to items of core/model.js.
import ckan from './adapters/ckan.js';
import udata from './adapters/udata.js';
import { normalizeItem } from './core/model.js';

// catalogue format -> the loader's type (Data.feed). Anything else is not offered.
export const LOADER_TYPES = {
  GEOJSON: 'geojson', TOPOJSON: 'topojson', CSV: 'csv', TSV: 'csv', JSON: 'json', KML: 'kml',
  GEOPARQUET: 'parquet', PARQUET: 'parquet', GPKG: 'gpkg', GEOPACKAGE: 'gpkg', FGB: 'flatgeobuf',
};

const enc = encodeURIComponent;

// CKAN with a format filter: the copied adapter has none, so it is added to the request URL
function ckanSearch(base, formats) {
  return async (query, { client, limit }) => {
    const fq = '&fq=' + enc('res_format:(' + formats.map(f => `"${f}"`).join(' OR ') + ')');
    const filtered = { ...client, json: (url, opts) => client.json(url + fq, opts) };
    return (await ckan.fetchPage({ base, query, client: filtered }, 0, limit)).items;
  };
}

// data.europa.eu: titles and descriptions come in all languages
function text(v) {
  if (!v || typeof v === 'string') return v || '';
  return v.it || v.en || Object.values(v)[0] || '';
}
const first = v => (Array.isArray(v) ? v[0] : v) || '';

async function europaSearch(query, { client, limit, country }) {
  const facets = { format: ['CSV', 'GEOJSON', 'JSON', 'KML', 'GPKG', 'PARQUET'] };
  if (country) facets.country = [country];
  const j = await client.json('https://data.europa.eu/api/hub/search/search?filter=dataset' +
    `&q=${enc(query)}&limit=${limit}&facets=${enc(JSON.stringify(facets))}`);
  return (j.result?.results || []).map(d => ({
    id: d.id,
    title: text(d.title),
    url: `https://data.europa.eu/data/datasets/${enc(d.id)}`,
    description: text(d.description),
    org: d.publisher?.name || text(d.catalog?.title),
    license: (d.distributions || []).map(r => r.license?.label || r.license?.id).find(Boolean) || '',
    created: d.issued,
    modified: d.modified,
    tags: (d.keywords || []).map(k => k.label),
    resources: (d.distributions || []).map(r => ({
      url: first(r.download_url) || first(r.access_url), format: r.format?.id || r.format?.label, name: text(r.title),
    })),
  }));
}

// Socrata's Discovery API over all its portals (the Catalog Lister adapter asks one portal at a time)
const GEO_COLUMNS = /^(point|multipoint|line|multiline|polygon|multipolygon|location)$/i;
async function socrataSearch(query, { client, limit }) {
  const j = await client.json(`https://api.us.socrata.com/api/catalog/v1?only=datasets&q=${enc(query)}&limit=${limit}`);
  return (j.results || []).map(r => {
    const m = r.resource, base = `https://${r.metadata.domain}`;
    const resources = [{ url: `${base}/api/views/${m.id}/rows.csv?accessType=DOWNLOAD`, format: 'csv', name: 'CSV' }];
    // with a geometry column the GeoJSON export carries it; that endpoint needs an explicit row limit
    if ((m.columns_datatype || []).some(t => GEO_COLUMNS.test(t))) {
      resources.unshift({ url: `${base}/resource/${m.id}.geojson?$limit=50000`, format: 'geojson', name: 'GeoJSON (max 50.000 record)' });
    }
    return {
      id: m.id, title: m.name, url: r.permalink || r.link, description: m.description,
      org: m.attribution || r.metadata.domain, license: r.metadata.license || '',
      created: m.createdAt, modified: m.data_updated_at || m.updatedAt,
      tags: r.classification?.domain_tags || [], resources,
    };
  });
}

export const CATALOGS = [
  { id: 'dati.gov.it', lang: 'Italian', about: 'Italy, all public bodies',
    search: ckanSearch('https://www.dati.gov.it/opendata', ['CSV', 'GEOJSON', 'JSON', 'KML']) },
  { id: 'data.europa.eu', lang: 'English', about: 'EU countries and institutions; takes a country filter',
    search: europaSearch },
  { id: 'data.gouv.fr', lang: 'French', about: 'France',
    // a smaller page than the adapter's own 100: a page carries every file of every dataset
    search: async (query, { client, limit }) =>
      (await udata.fetchPage.call({ pageSize: limit }, { base: 'https://www.data.gouv.fr', query, client }, 0, limit)).items },
  { id: 'HDX', lang: 'English', about: 'humanitarian data, mostly outside Europe',
    search: ckanSearch('https://data.humdata.org', ['CSV', 'GeoJSON', 'JSON', 'KML', 'Geopackage']) },
  { id: 'Socrata', lang: 'English', about: 'cities, counties and states, mostly USA',
    search: socrataSearch },
];

/** One catalogue, one query -> items with only the files that the loader reads. */
export async function searchCatalog(catalog, query, opts) {
  const raw = await catalog.search(query, opts);
  return raw.map(r => {
    const item = normalizeItem(r);
    item.catalog = catalog.id;
    item.resources = item.resources.filter(f => LOADER_TYPES[f.format]);
    return item;
  }).filter(item => item.resources.length);
}
