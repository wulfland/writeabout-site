#!/usr/bin/env node
// Verifies migration/urls.csv against a running site (default: `npx wrangler dev` on http://localhost:8787).
// Usage: node scripts/verify-urls.mjs [baseUrl] [--csv path]
// For every row: status per the "expected" column (200, 301 + target, "200|301"), at most one redirect hop followed,
// canonical tag equals the URL for 200 pages. Extra checks: every post without trailing slash gives one 301 to the slash URL;
// the feed is served as application/rss+xml. Writes migration/verify_report.json and migration/verify_report.md.
import fs from 'node:fs';

const args = process.argv.slice(2);
const csvIdx = args.indexOf('--csv');
const csvPath = csvIdx >= 0 ? args.splice(csvIdx, 2)[1] : 'migration/urls.csv';
const base = (args[0] ?? 'http://localhost:8787').replace(/\/$/, '');
const ORIGIN = 'https://writeabout.net';

function parseCsv(text) {
  const rows = [];
  let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...data] = rows.filter((r) => r.length > 1);
  return data.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const local = (u) => base + u.slice(ORIGIN.length || 0).replace(/^$/, '/');
const toLocal = (u) => (u.startsWith(ORIGIN) ? base + (u.slice(ORIGIN.length) || '/') : u);
async function get(u, extra = {}) {
  return fetch(u, { redirect: 'manual', headers: { 'User-Agent': 'verify-urls/1.0' }, ...extra });
}
const canonicalOf = (html) => html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
const absLoc = (res, from) => new URL(res.headers.get('location') ?? '', from).toString();

async function check(row) {
  const fails = [];
  const url = row.url;
  const full = toLocal(url);
  const expected = row.expected.split('|');
  const res = await get(full);
  const status = res.status;
  let detail = { status };
  if (!expected.includes(String(status))) fails.push(`status ${status}, expected ${row.expected}`);
  if (status === 301 || status === 302 || status === 307 || status === 308) {
    const loc = absLoc(res, full);
    detail.location = loc;
    if (status !== 301 && !expected.includes(String(status))) fails.push(`redirect is ${status}, not 301`);
    const t = row.target;
    if (/^https?:\/\//.test(t)) {
      const want = toLocal(t);
      if (loc !== want) fails.push(`location ${loc}, expected ${want}`);
    }
    // follow one hop: the target must be a 200 page
    const hop = await get(loc);
    detail.hopStatus = hop.status;
    if (hop.status !== 200) fails.push(`redirect target answers ${hop.status}`);
    else if (row.type !== 'special') {
      const html = await hop.text();
      const cu = canonicalOf(html);
      const want = new URL(loc.replace(base, ORIGIN).replace(/[?#].*$/, '')).toString();
      if (cu && cu !== want) fails.push(`target canonical ${cu}, expected ${want}`);
    }
  } else if (status === 200) {
    const ct = res.headers.get('content-type') ?? '';
    detail.contentType = ct;
    if (row.note === 'rss') {
      if (!ct.includes('application/rss+xml')) fails.push(`feed content-type ${ct}`);
    } else if (!ct.includes('text/html')) {
      // assets such as /favicon.ico: must have a body and an image type
      if (!(await res.arrayBuffer()).byteLength) fails.push('empty body');
      if (!ct.includes('image/')) fails.push(`content-type ${ct}`);
    } else {
      const html = await res.text();
      const cu = canonicalOf(html);
      const want = new URL(url).toString();
      detail.canonical = cu;
      if (cu !== want) fails.push(`canonical ${cu}, expected ${want}`);
    }
  }
  return { ...row, ok: fails.length === 0, fails, ...detail };
}

async function pool(items, fn, n = 12) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

const rows = parseCsv(fs.readFileSync(csvPath, 'utf8')).filter((r) => r.url);
const results = await pool(rows, check);

// extra: no-slash variant of every post, and the feed content type
const extra = await pool(rows.filter((r) => r.type === 'post'), async (r) => {
  const noSlash = toLocal(r.url).replace(/\/$/, '');
  const res = await get(noSlash);
  const fails = [];
  if (res.status !== 301) fails.push(`no-slash status ${res.status}, expected 301`);
  else if (absLoc(res, noSlash) !== toLocal(r.url)) fails.push(`no-slash location ${absLoc(res, noSlash)}`);
  return { url: noSlash.replace(base, ORIGIN), type: 'post-noslash', expected: '301', ok: fails.length === 0, fails, status: res.status };
});
const feed = await get(base + '/feed/');
const feedRes = { url: ORIGIN + '/feed/', type: 'feed-content-type', ok: (feed.headers.get('content-type') ?? '').includes('application/rss+xml'), fails: [], status: feed.status };
if (!feedRes.ok) feedRes.fails.push(`content-type ${feed.headers.get('content-type')}`);

const all = [...results, ...extra, feedRes];
const failed = all.filter((r) => !r.ok);
fs.writeFileSync('migration/verify_report.json', JSON.stringify({ base, date: new Date().toISOString(), total: all.length, failed: failed.length, results: all }, null, 1));
const byType = {};
for (const r of all) (byType[r.type] ??= { ok: 0, fail: 0 })[r.ok ? 'ok' : 'fail']++;
const md = [
  `# URL verification`,
  ``,
  `Base ${base}, ${new Date().toISOString()}. ${all.length} checks, ${all.length - failed.length} passed, ${failed.length} failed.`,
  ``,
  `## Failures`,
  ``,
  ...(failed.length ? failed.slice(0, 200).map((r) => `- ${r.url} (${r.type}): ${r.fails.join('; ')}`) : ['None.']),
  ``,
  `## By type`,
  ``,
  `| type | ok | fail |`,
  `|---|---|---|`,
  ...Object.entries(byType).map(([t, v]) => `| ${t} | ${v.ok} | ${v.fail} |`),
  ``,
].join('\n');
fs.writeFileSync('migration/verify_report.md', md);
console.log(md.split('\n').slice(0, 40).join('\n'));
process.exit(failed.length ? 1 : 0);
