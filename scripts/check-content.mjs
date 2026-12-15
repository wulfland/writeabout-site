#!/usr/bin/env node
// A1 verifier: compares src/content/** with migration/reference/posts.jsonl and the API export.
// Usage: node scripts/check-content.mjs [--idempotent] [--threshold=0.97] [--verbose]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import * as cheerio from 'cheerio';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const THRESHOLD = Number((args.find((a) => a.startsWith('--threshold=')) || '=0.97').split('=')[1]);
const POSTS = path.join(ROOT, 'src/content/posts');
const UPLOADS = path.join(ROOT, 'public/wp-content/uploads');
const results = [];
const report = (n, name, pass, detail) => { results.push({ n, pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${n}. ${name}: ${detail}`); };

const walk = (d, f = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p, f) : f.push(p); } return f; };
const sha = (dirs) => { const h = crypto.createHash('sha256'); for (const d of dirs) for (const f of walk(d).sort()) { h.update(path.relative(ROOT, f)); h.update(fs.readFileSync(f)); } return h.digest('hex'); };

function parseFile(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const fm = {};
  for (const line of m[1].split('\n')) { const i = line.indexOf(':'); fm[line.slice(0, i)] = JSON.parse(line.slice(i + 1).trim()); }
  return { fm, body: m[2] };
}
const ref = fs.readFileSync(path.join(ROOT, 'migration/reference/posts.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.kind === 'post');
const api = JSON.parse(fs.readFileSync(path.join(ROOT, '_import/api/posts.json'), 'utf8'));
const apiPosts = new Map((Array.isArray(api) ? api : api.posts).map((p) => [p.ID, p]));
const files = walk(POSTS).filter((f) => f.endsWith('.md')).sort();

// 1. file set
const keyOf = (u) => new URL(u).pathname.replace(/^\/|\/$/g, '');
const mine = new Set(files.map((f) => path.relative(POSTS, f).replace(/\.md$/, '')));
const theirs = new Set(ref.map((r) => keyOf(r.url)));
const onlyMine = [...mine].filter((k) => !theirs.has(k)), onlyTheirs = [...theirs].filter((k) => !mine.has(k));
report(1, 'post files == reference', files.length === 144 && !onlyMine.length && !onlyTheirs.length, `${files.length} files, reference ${ref.length}; extra ${onlyMine.length}, missing ${onlyTheirs.length}`);

// text rendering
const proc = unified().use(remarkParse).use(remarkGfm).use(remarkRehype, { allowDangerousHtml: true }).use(rehypeStringify, { allowDangerousHtml: true });
const entities = cheerio.load('<p></p>', null, false);
const toText = (md) => {
  const html = String(proc.processSync(md));
  const t = entities.root().html('<div>' + html.replace(/<[^>]+>/g, ' ') + '</div>').text();
  return t.replace(/\s+/g, ' ').trim();
};
// Myers LCS length (chars); returns ratio = 2*LCS/(a+b)
function ratio(a, b) {
  const n = a.length, m = b.length;
  if (!n && !m) return 1;
  const max = n + m, off = max + 1;
  const v = new Int32Array(2 * max + 3);
  for (let d = 0; d <= max; d++) {
    for (let k = -d; k <= d; k += 2) {
      let x = (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a.charCodeAt(x) === b.charCodeAt(y)) { x++; y++; }
      v[off + k] = x;
      if (x >= n && y >= m) { const lcs = (n + m - d) / 2; return (2 * lcs) / (n + m); }
    }
  }
  return 0;
}

// 2 & 3
let nestedPosts = 0;
const low = [], codeBad = [], entBad = [];
let minRatio = 1, sumRatio = 0;
const ratios = [];
const codeOf = (md) => { const tree = unified().use(remarkParse).use(remarkGfm).parse(md); const out = []; const rec = (n) => { if (n.type === 'code') out.push(n.value); (n.children || []).forEach(rec); }; rec(tree); return out; };
for (const r of ref) {
  const f = path.join(POSTS, keyOf(r.url) + '.md');
  if (!fs.existsSync(f)) continue;
  const { fm, body } = parseFile(f);
  const mt = toText(body);
  // normalisation: the live snapshot contains the WordPress.com ad-slot script (__ATA ...); it is not post content
  const rt = r.text.replace(/__ATA = window\.__ATA \|\| \{\};.*?\}\);/g, ' ').replace(/\s+/g, ' ').trim();
  const s = ratio(mt, rt);
  ratios.push({ slug: fm.slug, s, mw: mt.split(' ').length, rw: r.words });
  sumRatio += s; minRatio = Math.min(minRatio, s);
  if (s < THRESHOLD) low.push({ slug: fm.slug, s });
  const codes = codeOf(body);
  const src = apiPosts.get(fm.wpId);
  const $ = cheerio.load(src.content, null, false);
  // The reference counts every `<pre`, including the outer wrapper <pre style="white-space:normal"> of the Live Writer
  // code plugin, which nests the real <pre class="brush:...">. Expected = reference minus those wrappers.
  const wrappers = $('pre').filter((_, e) => $(e).children('pre').length > 0).length;
  // WordPress "preformatted" blocks with links are boxed prose and imported as quotes, not code.
  const boxedProse = $('pre.wp-block-preformatted').filter((_, e) => $(e).find('a').length > 0).length;
  const expected = r.code_blocks - wrappers - boxedProse;
  if (wrappers) nestedPosts++;
  if (codes.length !== expected) codeBad.push(`${fm.slug}: md ${codes.length} vs ref ${r.code_blocks} (minus ${wrappers} wrappers)`);
  const srcCodeText = $('pre').map((_, e) => $(e).children('pre').length ? '' : $(e).text()).get().join('\n');
  for (const ent of ['&lt;', '&gt;', '&amp;', '&quot;']) {
    const inMd = codes.join('\n').split(ent).length - 1, inSrc = srcCodeText.split(ent).length - 1;
    if (inMd > inSrc) entBad.push(`${fm.slug}: ${ent} md ${inMd} > source ${inSrc}`);
  }
}
if (args.includes('--verbose')) ratios.sort((a, b) => a.s - b.s).slice(0, 15).forEach((x) => console.log(`   ${x.s.toFixed(4)} ${x.slug} words md=${x.mw} ref=${x.rw}`));
report(2, `text similarity >= ${THRESHOLD}`, low.length === 0, `${ref.length - low.length}/${ref.length} pass, min ${minRatio.toFixed(4)}, mean ${(sumRatio / ref.length).toFixed(4)}${low.length ? '; below: ' + low.map((x) => `${x.slug} ${x.s.toFixed(3)}`).join(', ') : ''}`);
report(3, 'code blocks == reference, no stray entities', !codeBad.length && !entBad.length, `${nestedPosts} posts have nested Live Writer wrapper <pre> that the reference counts twice; count mismatches ${codeBad.length}, entity issues ${entBad.length}${[...codeBad, ...entBad].slice(0, 10).map((x) => '\n   ' + x).join('')}`);

// 4. wordpress.com / wp.com references (allow-list: wpGuid frontmatter, which feeds the RSS <guid>)
const hits = [], prose = [];
for (const f of walk(path.join(ROOT, 'src/content'))) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (/^wpGuid: /.test(line)) return;
    // URLs/hosts only; prose mentions of the product name "WordPress.com" are content, not references
    if (/(\/\/|@|\.)(?:[a-z0-9-]+\.)*(wordpress\.com|wp\.com)\b/i.test(line) || /\b(wordpress\.com|wp\.com)\//i.test(line)) hits.push(`${path.relative(ROOT, f)}:${i + 1}`);
    else if (/wordpress\.com|(^|[^a-z])wp\.com/i.test(line)) prose.push(`${path.relative(ROOT, f)}:${i + 1}`);
  });
}
report(4, 'no wordpress.com / wp.com refs (allow-list: wpGuid frontmatter, prose mentions)', hits.length === 0, `${hits.length} hits (+${prose.length} prose mention(s) of the product name allowed)${hits.slice(0, 5).map((h) => '\n   ' + h).join('')}`);

// 5. images
const refs = new Set(); const remote = new Set();
for (const f of walk(path.join(ROOT, 'src/content')).filter((x) => /\.(md|json)$/.test(x))) {
  const txt = fs.readFileSync(f, 'utf8');
  for (const m of txt.matchAll(/\/wp-content\/uploads\/[^\s)"'<>\\]+/g)) refs.add(decodeURIComponent(m[0].replace('/wp-content/uploads/', '')));
  for (const m of txt.matchAll(/!\[[^\]]*\]\((https?:[^)\s]+)/g)) remote.add(m[1]);
}
const sig = (b) => {
  if (b.length < 4) return false;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return true;
  if (b[0] === 0xff && b[1] === 0xd8) return true;
  if (b.slice(0, 3).toString() === 'GIF') return true;
  if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return true;
  if (/<svg/i.test(b.slice(0, 600).toString())) return true;
  return false;
};
const MEDIA_EXT = /\.(mp4|mov|webm|pdf|zip|docx?|pptx?|xlsx?|txt|ics)$/i;
const badImg = [];
// PDFs (handouts) are served outside public/ (25 MiB asset limit); they must be listed in migration/handouts.json.
const handoutsFile = path.join(ROOT, 'migration/handouts.json');
const handouts = new Set(fs.existsSync(handoutsFile) ? JSON.parse(fs.readFileSync(handoutsFile, 'utf8')).map((h) => decodeURIComponent(h.path.replace('/wp-content/uploads/', ''))) : []);
for (const rel of refs) {
  if (/\.pdf$/i.test(rel)) { if (!handouts.has(rel)) badImg.push(`${rel}: pdf not in migration/handouts.json`); continue; }
  const f = path.join(UPLOADS, rel);
  if (!fs.existsSync(f) || fs.statSync(f).size === 0) { badImg.push(`${rel}: missing or empty`); continue; }
  if (MEDIA_EXT.test(rel)) continue;
  if (!sig(fs.readFileSync(f))) badImg.push(`${rel}: bad header`);
}
report(5, 'local uploads exist, non-empty, valid header', badImg.length === 0, `${refs.size} referenced, ${badImg.length} bad, ${remote.size} remote images kept${badImg.slice(0, 10).map((x) => '\n   ' + x).join('')}`);

// 6. idempotence
if (args.includes('--idempotent')) {
  const dirs = [POSTS, path.join(ROOT, 'src/content/comments'), UPLOADS];
  const before = sha(dirs);
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/import-wp.mjs')], { stdio: 'pipe' });
  const after = sha(dirs);
  report(6, 'import twice => identical tree', before === after, `sha256 ${before.slice(0, 16)} -> ${after.slice(0, 16)}`);
} else console.log('SKIP 6. idempotence (run with --idempotent)');

const failed = results.filter((r) => !r.pass).length;
process.exit(failed ? 1 : 0);
