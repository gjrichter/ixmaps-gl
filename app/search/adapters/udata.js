// udata: data.gouv.fr and the other portals running the same software.
// Docs: https://guides.data.gouv.fr/api

export default {
  id: 'udata',
  label: 'udata (data.gouv.fr)',
  pageSize: 100,
  example: 'https://www.data.gouv.fr',

  normalize: base => new URL(base).origin,

  async probe(ctx) {
    const j = await ctx.client.json(`${ctx.base}/api/1/datasets/?page_size=1`);
    return Array.isArray(j?.data) && typeof j.total === 'number' && 'page_size' in j;
  },

  async fetchPage(ctx, offset, limit) {
    // udata pages by number, so always request full pages and slice to the wanted window
    // (the last crawl() request may ask for fewer than a full page).
    const size = this.pageSize;
    const page = Math.floor(offset / size) + 1;
    const skip = offset % size;
    const q = ctx.query ? `&q=${encodeURIComponent(ctx.query)}` : '';
    const j = await ctx.client.json(`${ctx.base}/api/1/datasets/?page_size=${size}&page=${page}${q}`);
    return {
      total: j.total,
      items: j.data.slice(skip, skip + limit).map(d => ({
        id: d.id,
        title: d.title,
        url: d.page,
        description: d.description,
        org: d.organization?.name || d.owner?.slug || '',
        license: d.license || '',
        created: d.created_at,
        modified: d.last_modified,
        tags: d.tags || [],
        views: d.metrics?.views,
        contact: d.contact_points?.[0]?.email || '',
        resources: (d.resources || []).map(r => ({ url: r.url, format: r.format, size: r.filesize, name: r.title })),
      })),
    };
  },
};
