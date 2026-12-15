#!/usr/bin/env node
// Checks internal links in the built site (dist/).
// Walks every .html file, collects href/src values that start with "/", and resolves each one against dist/:
//   "/a/b/"      -> dist/a/b/index.html
//   "/a/b.pdf"   -> dist/a/b.pdf
// A path is also accepted when it matches an exact "from" rule in dist/_redirects, or a splat rule ("/x/*") by prefix.
// Anchor-only, mailto:, query-only and protocol-relative links are ignored.
// Usage: node scripts/check-links.mjs [distDir]
// Exit code 1 if any broken internal link is found.
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const dist = path.resolve(process.argv[2] ?? 'dist');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// ---- redirect rules ----
const exact = new Set();
const splats = [];
const redirectsFile = path.join(dist, '_redirects');
if (fs.existsSync(redirectsFile)) {
  for (const line of fs.readFileSync(redirectsFile, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const from = t.split(/\s+/)[0];
    if (from.endsWith('*')) splats.push(from.slice(0, -1));
    else exact.add(from);
  }
}
const redirectMatch = (p) => exact.has(p) || splats.some((s) => p.startsWith(s));

// ---- path resolution ----
function resolveFile(p) {
  let rel = p.split('?')[0].split('#')[0];
  let decoded = rel;
  try { decoded = decodeURIComponent(rel); }
  catch { /* keep raw */ }
  for (const candidate of [rel, decoded]) {
    if (candidate.endsWith('/')) {
      const f = path.join(dist, candidate, 'index.html');
      if (fs.existsSync(f)) return { ok: true, file: f };
    } else {
      const f = path.join(dist, candidate);
      if (fs.existsSync(f) && fs.statSync(f).isFile()) return { ok: true, file: f };
    }
  }
  return { ok: false };
}

function classify(p) {
  const bare = p.split('?')[0].split('#')[0];
  if (resolveFile(bare).ok) return 'file';
  if (redirectMatch(bare)) return 'redirect';
  // no trailing slash but directory index exists: a served-by-host trailing-slash redirect, reported separately
  if (!bare.endsWith('/') && fs.existsSync(path.join(dist, decodeURIComponent(bare), 'index.html'))) return 'slash-missing';
  return null;
}

// ---- collect links ----
const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));
const broken = [];
const counts = { file: 0, redirect: 0, 'slash-missing': 0 };
let total = 0;

for (const file of htmlFiles) {
  const $ = cheerio.load(fs.readFileSync(file, 'utf8'));
  const page = '/' + path.relative(dist, file).split(path.sep).join('/');
  $('[href],[src]').each((_, el) => {
    for (const attr of ['href', 'src']) {
      const v = $(el).attr(attr);
      if (v === undefined) continue;
      const val = v.trim();
      if (!val.startsWith('/') || val.startsWith('//')) continue;
      if (val.startsWith('#')) continue;
      total++;
      const kind = classify(val);
      if (kind) counts[kind]++;
      else broken.push({ page, attr, link: val, tag: el.tagName });
    }
  });
}

const uniqueBroken = [...new Map(broken.map((b) => [`${b.page}|${b.link}`, b])).values()];
console.log(`HTML files: ${htmlFiles.length}`);
console.log(`Internal links checked: ${total} (file ${counts.file}, redirect rule ${counts.redirect}, missing trailing slash ${counts['slash-missing']})`);
console.log(`Broken internal links: ${broken.length} occurrences, ${uniqueBroken.length} unique page/link pairs`);
for (const b of uniqueBroken) console.log(`  ${b.page}  <${b.tag} ${b.attr}="${b.link}">`);
process.exit(broken.length ? 1 : 0);
