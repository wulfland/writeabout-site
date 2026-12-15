// Worker entry for writeabout.net: static assets plus the few things _redirects cannot do.
import wpid from './generated/wpid-map.json';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const APEX = 'writeabout.net';
const map = wpid as { p: Record<string, string>; page: Record<string, string> };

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
    return finish(res, url);
  },
};

function finish(res: Response, url: URL): Response {
  if (url.hostname.endsWith('.workers.dev')) {
    res = new Response(res.body, res);
    res.headers.set('X-Robots-Tag', 'noindex');
  }
  return res;
}
