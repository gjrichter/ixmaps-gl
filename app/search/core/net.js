// HTTP client used by adapters. Works in the browser and in Node >= 18.
//
// `proxy` (optional) lets CORS-blocked portals work. Two forms:
//   prefix:    "https://proxy.example/"              -> proxy + targetUrl
//   template:  "https://proxy.example/?u={url}"      -> {url} replaced by encodeURIComponent(targetUrl)

export class HttpError extends Error {
  constructor(status, url) {
    super(`HTTP ${status} for ${url}`);
    this.status = status;
    this.url = url;
  }
}

export function wrapProxy(proxy, url) {
  if (!proxy) return url;
  return proxy.includes('{url}') ? proxy.replace('{url}', encodeURIComponent(url)) : proxy + url;
}

export function createClient({ proxy = '', timeout = 30000, signal } = {}) {
  async function run(url, opts, read) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts.timeout || timeout);
    const outer = opts.signal || signal;
    if (outer) {
      if (outer.aborted) ctrl.abort();
      else outer.addEventListener('abort', () => ctrl.abort(), { once: true });
    }
    try {
      const res = await fetch(wrapProxy(proxy, url), { signal: ctrl.signal });
      if (!res.ok) throw new HttpError(res.status, url);
      return await read(res);
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    proxy,
    json: (url, opts = {}) => run(url, opts, r => r.json()),
    text: (url, opts = {}) => run(url, opts, r => r.text()),
  };
}

// Normalise what a user typed into an http(s) URL: adds a scheme, drops query and hash.
export function cleanBaseUrl(input) {
  let s = String(input || '').trim();
  if (!s) throw new Error('Please enter a catalog URL');
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  const u = new URL(s);
  u.hash = '';
  u.search = '';
  return u.toString().replace(/\/+$/, '');
}

// Cut a pasted API or dataset path back to the portal root ("…/api/3/action/x" -> "…").
export function stripApiPath(base) {
  return base.replace(/\/(api|dataset|datasets|explore|catalog)(\/.*)?$/i, '');
}
