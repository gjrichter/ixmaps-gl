// CKAN (and DKAN, which exposes the same action API).
// Docs: https://docs.ckan.org/en/latest/api/#ckan.logic.action.get.package_search

import { stripApiPath } from '../core/net.js';

export default {
  id: 'ckan',
  label: 'CKAN / DKAN',
  pageSize: 100,
  example: 'https://dati.gov.it/opendata',

  normalize: stripApiPath,

  async probe(ctx) {
    const j = await ctx.client.json(`${ctx.base}/api/3/action/package_search?rows=0`);
    return j?.success === true && typeof j.result?.count === 'number';
  },

  async fetchPage(ctx, offset, limit) {
    const q = encodeURIComponent(ctx.query || '*:*');
    const j = await ctx.client.json(`${ctx.base}/api/3/action/package_search?q=${q}&rows=${limit}&start=${offset}`);
    if (!j.success) throw new Error(j.error?.message || 'CKAN returned success=false');
    return {
      total: j.result.count,
      items: j.result.results.map(p => ({
        id: p.id,
        title: p.title || p.name,
        url: `${ctx.base}/dataset/${p.name}`,
        description: p.notes,
        org: p.organization?.title || p.organization?.name || '',
        license: p.license_title || p.license_id || '',
        created: p.metadata_created,
        modified: p.metadata_modified,
        tags: (p.tags || []).map(t => t.name),
        views: p.tracking_summary?.total,
        author: p.author || p.maintainer || '',
        contact: p.maintainer_email || p.author_email || '',
        resources: (p.resources || []).map(r => ({ url: r.url, format: r.format, size: r.size, name: r.name })),
      })),
    };
  },
};
