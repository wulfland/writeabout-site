// Worker entry for writeabout.net: static assets plus the few things _redirects cannot do.
import wpid from './generated/wpid-map.json';
import siteMap from './generated/site-map.json';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const APEX = 'writeabout.net';
const map = wpid as { p: Record<string, string>; page: Record<string, string> };
const { dates, tags } = siteMap as { dates: Record<string, string[]>; tags: Record<string, string> };

const redirect = (to: string | URL, status = 301) =>
  new Response(null, { status, headers: { Location: String(to), 'Cache-Control': 'public, max-age=3600' } });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // www -> apex
    if (url.hostname === `www.${APEX}`) {
      url.hostname = APEX;
      url.protocol = 'https:';
      url.port = '';
      return redirect(url);
    }

    // ?p=<id>, ?page_id=<id>, ?feed=... on the home path
    if (url.pathname === '/' && url.search) {
      const p = url.searchParams.get('p') ?? url.searchParams.get('page_id');
      const target = p ? (map.p[p] ?? map.page[p]) : undefined;
      if (target) return redirect(new URL(target, url.origin));
      if (url.searchParams.has('feed')) return redirect(new URL('/feed/', url.origin));
      // WordPress search, tag and category query forms
      const q = url.searchParams.get('s');
      if (q !== null) return redirect(new URL(`/search/?q=${encodeURIComponent(q)}`, url.origin), 302);
      const tag = url.searchParams.get('tag');
      if (tag) return redirect(new URL(tags[tag.toLowerCase()] ?? '/', url.origin));
      if (url.searchParams.has('cat')) return redirect(new URL('/', url.origin));
    }

    // RSS lives in dist/feed/index.xml; serve it at /feed/ with the right content type.
    if (url.pathname === '/feed/') {
      const res = await env.ASSETS.fetch(new Request(new URL('/feed/index.xml', url.origin), request));
      const out = new Response(res.body, res);
      if (res.ok) out.headers.set('Content-Type', 'application/rss+xml; charset=utf-8');
      return finish(out, url);
    }

    let res = await env.ASSETS.fetch(request);
    // Asset handling redirects /path to /path/ with a 307; make it permanent.
    if (res.status === 307 || res.status === 302) {
      const loc = res.headers.get('Location');
      if (loc) res = redirect(new URL(loc, url.origin));
    }
    // Only paths the asset lookup could not serve get the (slightly more expensive) WordPress-compat handling.
    if (res.status === 404) {
      const fallback = await notFound(request, env, url);
      if (fallback) return finish(fallback, url);
    }
    return finish(res, url);
  },
};

const POST_RE = /^\/(\d{4})\/(\d{2})\/(\d{2})\/([^/]+)(?:\/(feed|embed|trackback|amp|comment-page-\d+))?\/?$/i;

/** Slug tolerance (B4): decoded/lowercase match, the only post of that day, or a prefix match. */
function resolveSlug(y: string, m: string, d: string, raw: string): string | null {
  let x = raw;
  try { x = decodeURIComponent(raw); } catch { /* keep raw */ }
  x = x.toLowerCase();
  const slugs = dates[`${y}/${m}/${d}`];
  if (!slugs) return null;
  const exact = slugs.find((s) => s.toLowerCase() === x);
  if (exact) return exact;
  if (slugs.length === 1) return slugs[0];
  const near = slugs.filter((s) => s.toLowerCase().startsWith(x) || x.startsWith(s.toLowerCase()));
  return near.length === 1 ? near[0] : null;
}

async function notFound(request: Request, env: Env, url: URL): Promise<Response | null> {
  const path = url.pathname;

  // WordPress post sub-URLs and slug variants
  const m = path.match(POST_RE);
  if (m) {
    const [, y, mo, d, x, suffix] = m;
    if (suffix?.toLowerCase() === 'feed') return redirect(new URL('/feed/', url.origin));
    const slug = resolveSlug(y, mo, d, x);
    if (slug) {
      const target = `/${y}/${mo}/${d}/${slug}/`;
      if (target !== path) return redirect(new URL(target, url.origin));
    }
    return null;
  }

  // No-slash variant of any page type whose slash form exists (or redirects): one 301.
  if (!path.endsWith('/') && !/\.[A-Za-z0-9]+$/.test(path)) {
    const slashed = new URL(url);
    slashed.pathname = `${path}/`;
    const res = await env.ASSETS.fetch(new Request(slashed, request));
    if (res.status === 301 || res.status === 302 || res.status === 307 || res.status === 308) {
      const loc = res.headers.get('Location');
      if (loc) return redirect(new URL(loc, url.origin));
    } else if (res.status !== 404) {
      return redirect(slashed);
    }
  }
  return null;
}

function finish(res: Response, url: URL): Response {
  if (url.hostname.endsWith('.workers.dev')) {
    res = new Response(res.body, res);
    res.headers.set('X-Robots-Tag', 'noindex');
  }
  return res;
}
